import { Component, computed, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { Subject, combineLatest, startWith, switchMap } from 'rxjs';

import { EstadoCarga, conEstado } from '../../core/api/estado-carga';
import { RestaurantesApi } from '../../core/api/restaurantes-api';
import { EstadoCargaComponent } from '../../core/ui/estado-carga';
import { RestaurantesData } from '../../data/restaurantes.interface';
import { ReservationService } from '../../services/reservation.service';

@Component({
  selector: 'app-detalle',
  imports: [CommonModule, RouterModule, FormsModule, EstadoCargaComponent],
  templateUrl: './detalle.html',
  styles: ``,
})
export class Detalle {
  private readonly api = inject(RestaurantesApi);
  private readonly router = inject(Router);
  private readonly svc = inject(ReservationService);
  private readonly recarga$ = new Subject<void>();

  /** Parámetro :slug de la ruta (withComponentInputBinding). */
  readonly slug = input.required<string>();

  readonly estado = toSignal(
    combineLatest([toObservable(this.slug), this.recarga$.pipe(startWith(undefined))]).pipe(
      switchMap(([slug]) => conEstado(this.api.obtener(slug))),
    ),
    { initialValue: { tipo: 'cargando', lento: false } as EstadoCarga<RestaurantesData> },
  );

  readonly restaurante = computed(() => {
    const estado = this.estado();
    return estado.tipo === 'listo' ? estado.datos : undefined;
  });

  selectedFecha = '';
  selectedHora = '20:00';
  selectedPersonas = 2;

  reviews = [
    { name: 'Carlos M.', time: 'hace 2 días', comment: 'Excelente comida y servicio impecable.' },
    { name: 'Ana P.', time: 'hace 1 semana', comment: 'Muy buena relación calidad-precio.' },
    { name: 'Luis F.', time: 'hace 2 semanas', comment: 'El ambiente es increíble.' },
  ];

  times = ['12:00', '13:00', '14:00', '19:00', '19:30', '20:00', '20:30', '21:00'];
  guestsOptions = [1, 2, 3, 4, 5, 6, 7, 8];

  recargar(): void {
    this.recarga$.next();
  }

  hacerReserva(): void {
    const restaurante = this.restaurante();
    if (!restaurante) return;
    this.svc.restauranteId.set(restaurante.id);
    this.svc.fecha.set(this.selectedFecha);
    this.svc.hora.set(this.selectedHora);
    this.svc.personas.set(Number(this.selectedPersonas));
    this.router.navigate(['/reserva']);
  }
}
