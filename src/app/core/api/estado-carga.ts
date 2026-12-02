import { HttpErrorResponse } from '@angular/common/http';
import {
  MonoTypeOperatorFunction,
  Observable,
  catchError,
  map,
  merge,
  of,
  retry,
  share,
  takeUntil,
  throwError,
  timer,
} from 'rxjs';

export type EstadoCarga<T> =
  | { tipo: 'cargando'; lento: boolean }
  | { tipo: 'listo'; datos: T }
  | { tipo: 'no-encontrado' }
  | { tipo: 'error' };

export const RETRASO_LENTO_MS = 3000;

const ESTADOS_SERVIDOR_DORMIDO = [0, 502, 503, 504];

/** Render Free se duerme: reintenta 3 veces (1 s, 2 s, 4 s) solo ante errores de red o de gateway. */
export function reintentarSiServidorDormido<T>(): MonoTypeOperatorFunction<T> {
  return retry<T>({
    count: 3,
    delay: (error: unknown, intento: number) => {
      if (error instanceof HttpErrorResponse && ESTADOS_SERVIDOR_DORMIDO.includes(error.status)) {
        return timer(1000 * 2 ** (intento - 1));
      }
      return throwError(() => error);
    },
  });
}

/** Convierte una petición en estados de carga para la vista (cargando → lento → listo/error). */
export function conEstado<T>(fuente$: Observable<T>): Observable<EstadoCarga<T>> {
  const resultado$ = fuente$.pipe(
    map((datos): EstadoCarga<T> => ({ tipo: 'listo', datos })),
    catchError((error: unknown) => {
      console.error('Error al cargar datos de la API', error);
      const estado: EstadoCarga<T> =
        error instanceof HttpErrorResponse && error.status === 404
          ? { tipo: 'no-encontrado' }
          : { tipo: 'error' };
      return of(estado);
    }),
    share(),
  );
  const lento$ = timer(RETRASO_LENTO_MS).pipe(
    map((): EstadoCarga<T> => ({ tipo: 'cargando', lento: true })),
    takeUntil(resultado$),
  );
  return merge(of<EstadoCarga<T>>({ tipo: 'cargando', lento: false }), lento$, resultado$);
}
