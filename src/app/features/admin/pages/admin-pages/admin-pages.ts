import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { SesionAdmin } from '../../../../core/auth/sesion-admin';
import { Reservas } from '../../components/reservas/reservas';
import { Estadisticas } from '../../components/estadisticas/estadisticas';
import { Resenas } from '../../components/resenas/resenas';
import { Perfil } from '../../components/perfil/perfil';

export type AdminSeccion = 'reservas' | 'estadisticas' | 'resenas' | 'perfil';

@Component({
  selector: 'app-admin-pages',
  imports: [RouterLink, Reservas, Estadisticas, Resenas, Perfil],
  templateUrl: './admin-pages.html',
  styles: ``,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminPages {
  private readonly sesion = inject(SesionAdmin);
  private readonly router = inject(Router);

  /** Nombre del restaurante de la sesión iniciada. */
  readonly nombreRestaurante = computed(() => this.sesion.sesion()?.restaurante ?? '');
  seccionActiva = signal<AdminSeccion>('reservas');

  readonly menu = [
    { id: 'reservas' as const, label: 'Reservas' },
    { id: 'estadisticas' as const, label: 'Estadísticas' },
    { id: 'resenas' as const, label: 'Reseñas' },
    { id: 'perfil' as const, label: 'Perfil' },
  ];

  setSeccion(seccion: AdminSeccion) {
    this.seccionActiva.set(seccion);
  }

  cerrarSesion() {
    this.sesion.cerrar();
    void this.router.navigate(['/admin/login']);
  }
}
