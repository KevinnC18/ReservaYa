import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Subject, startWith, switchMap } from 'rxjs';

import { EstadoCarga, conEstado } from '../../../../core/api/estado-carga';
import { RestaurantesApi } from '../../../../core/api/restaurantes-api';
import { EstadoCargaComponent } from '../../../../core/ui/estado-carga';
import { RestaurantesData } from '../../../../data/restaurantes.interface';

@Component({
  standalone: true,
  selector: 'app-restaurantes',
  imports: [RouterLink, EstadoCargaComponent],
  templateUrl: './restaurantes.html',
  styles: ``,
})
export class Restaurantes {
  private readonly api = inject(RestaurantesApi);
  private readonly recarga$ = new Subject<void>();

  readonly estado = toSignal(
    this.recarga$.pipe(
      startWith(undefined),
      switchMap(() => conEstado(this.api.listar())),
    ),
    { initialValue: { tipo: 'cargando', lento: false } as EstadoCarga<RestaurantesData[]> },
  );

  readonly populares = computed(() => {
    const estado = this.estado();
    return estado.tipo === 'listo' ? estado.datos.filter((r) => r.popular) : [];
  });

  recargar(): void {
    this.recarga$.next();
  }
}
