import { HttpErrorResponse } from '@angular/common/http';
import { Subject, defer, of, throwError } from 'rxjs';
import { vi } from 'vitest';

import { EstadoCarga, RETRASO_LENTO_MS, conEstado, reintentarSiServidorDormido } from './estado-carga';

describe('conEstado', () => {
  afterEach(() => vi.useRealTimers());

  it('emite cargando y luego listo', () => {
    const estados: EstadoCarga<number>[] = [];
    conEstado(of(7)).subscribe((e) => estados.push(e));
    expect(estados).toEqual([{ tipo: 'cargando', lento: false }, { tipo: 'listo', datos: 7 }]);
  });

  it('marca la carga como lenta a los 3 s', () => {
    vi.useFakeTimers();
    const fuente = new Subject<number>();
    const estados: EstadoCarga<number>[] = [];
    conEstado(fuente).subscribe((e) => estados.push(e));
    vi.advanceTimersByTime(RETRASO_LENTO_MS);
    fuente.next(1);
    expect(estados).toEqual([
      { tipo: 'cargando', lento: false },
      { tipo: 'cargando', lento: true },
      { tipo: 'listo', datos: 1 },
    ]);
  });

  it('traduce 404 a no-encontrado y otros errores a error', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const e404: EstadoCarga<number>[] = [];
    conEstado(throwError(() => new HttpErrorResponse({ status: 404 }))).subscribe((e) => e404.push(e));
    expect(e404.at(-1)).toEqual({ tipo: 'no-encontrado' });
    const e500: EstadoCarga<number>[] = [];
    conEstado(throwError(() => new HttpErrorResponse({ status: 500 }))).subscribe((e) => e500.push(e));
    expect(e500.at(-1)).toEqual({ tipo: 'error' });
  });
});

describe('reintentarSiServidorDormido', () => {
  afterEach(() => vi.useRealTimers());

  it('reintenta ante 503 con espera creciente y luego tiene éxito', () => {
    vi.useFakeTimers();
    let intentos = 0;
    const fuente = defer(() => {
      intentos++;
      return intentos < 3 ? throwError(() => new HttpErrorResponse({ status: 503 })) : of('ok');
    });
    const valores: string[] = [];
    fuente.pipe(reintentarSiServidorDormido()).subscribe((v) => valores.push(v));
    expect(intentos).toBe(1);
    vi.advanceTimersByTime(1000);
    expect(intentos).toBe(2);
    vi.advanceTimersByTime(2000);
    expect(intentos).toBe(3);
    expect(valores).toEqual(['ok']);
  });

  it('no reintenta errores de cliente', () => {
    let intentos = 0;
    const fuente = defer(() => {
      intentos++;
      return throwError(() => new HttpErrorResponse({ status: 404 }));
    });
    let recibido: unknown;
    fuente.pipe(reintentarSiServidorDormido()).subscribe({ error: (e) => (recibido = e) });
    expect(intentos).toBe(1);
    expect((recibido as HttpErrorResponse).status).toBe(404);
  });
});
