import { Injectable, signal, computed } from '@angular/core';

import { ReservaCreadaDto } from '../core/api/api.models';
import { RestaurantesData } from '../data/restaurantes.interface';

@Injectable({ providedIn: 'root' })
export class ReservationService {
  /** Restaurante elegido en el detalle (viene de la API). */
  restaurante = signal<RestaurantesData | null>(null);
  restauranteId = signal<number>(1);
  fecha = signal<string>('');
  hora = signal<string>('20:00');
  personas = signal<number>(2);
  nombre = signal<string>('');
  telefono = signal<string>('');
  correo = signal<string>('');
  notas = signal<string>('');
  codigoReserva = signal<string>('');
  mesa = signal<string>('');

  fechaFormateada = computed(() => {
    if (!this.fecha()) return '';
    const [y, m, d] = this.fecha().split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('es-CO', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    });
  });

  fechaCorta = computed(() => {
    if (!this.fecha()) return '';
    const [y, m, d] = this.fecha().split('-').map(Number);
    const dateStr = new Date(y, m - 1, d).toLocaleDateString('es-CO', {
      weekday: 'short', day: 'numeric', month: 'short',
    });
    return `${dateStr} · ${this.hora()}`;
  });

  /** Guarda lo que confirmó el servidor: código, mesa asignada y datos finales de la reserva. */
  registrarReserva(reserva: ReservaCreadaDto): void {
    this.codigoReserva.set(reserva.codigo);
    this.mesa.set(reserva.mesa);
    this.fecha.set(reserva.fecha);
    this.hora.set(reserva.hora);
    this.personas.set(reserva.personas);
    this.nombre.set(reserva.nombre);
  }
}
