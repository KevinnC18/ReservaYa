import { Component, inject, computed } from '@angular/core';
import { Router } from '@angular/router';

import { RestaurantesData } from '../../data/restaurantes.interface';
import { ReservationService } from '../../services/reservation.service';

/** Valores vacíos mientras se redirige (si se llega a /confirmacion sin haber reservado). */
const SIN_RESTAURANTE: RestaurantesData = {
  id: 0, slug: '', name: '', description: '', location: '', image: '', imageFood: '',
  rating: 0, value: '', category: '', schedule: '', phone: '', page: '', popular: false,
};

@Component({
  selector: 'app-confirmacion',
  imports: [],
  templateUrl: './confirmacion.html',
  styles: ``,
})
export class Confirmacion {
  private router = inject(Router);
  readonly svc = inject(ReservationService);

  readonly restaurante = computed(() => this.svc.restaurante() ?? SIN_RESTAURANTE);

  constructor() {
    // Sin código de reserva no hay nada que confirmar (por ejemplo, al recargar la página).
    if (!this.svc.codigoReserva()) void this.router.navigate(['/inicio']);
  }

  volverAlInicio(): void {
    this.router.navigate(['/inicio']);
  }
}
