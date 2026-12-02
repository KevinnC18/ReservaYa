import { Component, inject, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { mensajeDeError } from '../../core/api/errores-api';
import { ReservasApi } from '../../core/api/reservas-api';
import { RestaurantesData } from '../../data/restaurantes.interface';
import { ReservationService } from '../../services/reservation.service';

/** Valores vacíos mientras se redirige (si se llega a /reserva sin haber elegido un restaurante). */
const SIN_RESTAURANTE: RestaurantesData = {
  id: 0, slug: '', name: '', description: '', location: '', image: '', imageFood: '',
  rating: 0, value: '', category: '', schedule: '', phone: '', page: '', popular: false,
};

@Component({
  selector: 'app-reserva',
  imports: [CommonModule, FormsModule],
  templateUrl: './reserva.html',
  styles: ``,
})
export class Reserva {
  private router = inject(Router);
  private reservasApi = inject(ReservasApi);
  readonly svc = inject(ReservationService);

  readonly restaurante = computed(() => this.svc.restaurante() ?? SIN_RESTAURANTE);

  nombre = '';
  telefono = '';
  correo = '';
  aceptaTerminos = false;
  notas = '';

  readonly enviando = signal(false);
  readonly error = signal('');

  constructor() {
    // Sin restaurante elegido (por ejemplo, al recargar la página) no hay nada que reservar.
    if (!this.svc.restaurante()) void this.router.navigate(['/busqueda']);
  }

  // Se valida que el usuario haya aceptado los términos y campos requeridos
  get formValido(): boolean {
    return !!(this.aceptaTerminos && this.nombre.trim() && this.telefono.trim() && this.correo.trim());
  }

  backToDetalle(): void {
    // Vuelve al restaurante seleccionado
    this.router.navigate(['/detalle', this.restaurante().slug]);
  }

  confirmarReserva(): void {
    const restaurante = this.svc.restaurante();
    if (!restaurante || !this.formValido || this.enviando()) return;

    this.error.set('');
    this.enviando.set(true);
    this.svc.telefono.set(this.telefono);
    this.svc.correo.set(this.correo);
    this.svc.notas.set(this.notas);

    this.reservasApi
      .crear(restaurante.slug, {
        fecha: this.svc.fecha(),
        hora: this.svc.hora(),
        personas: this.svc.personas(),
        nombre: this.nombre.trim(),
        telefono: this.telefono.trim(),
        correo: this.correo.trim(),
        notas: this.notas.trim(),
      })
      .subscribe({
        next: (reserva) => {
          this.svc.registrarReserva(reserva);
          this.enviando.set(false);
          void this.router.navigate(['/confirmacion']);
        },
        error: (error: unknown) => {
          this.enviando.set(false);
          this.error.set(mensajeDeError(error, 'No pudimos crear la reserva. Inténtalo de nuevo.'));
        },
      });
  }
}
