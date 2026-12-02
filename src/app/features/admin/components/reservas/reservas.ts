import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { AdminApi } from '../../../../core/api/admin-api';
import { ReservaPanelDto, ReservasDelDiaDto } from '../../../../core/api/api.models';
import { mensajeDeError } from '../../../../core/api/errores-api';
import { SesionAdmin } from '../../../../core/auth/sesion-admin';

export type ReservaItem = ReservaPanelDto;

@Component({
  selector: 'app-reservas',
  imports: [FormsModule, RouterLink],
  templateUrl: './reservas.html',
  styles: ``,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Reservas {
  private readonly api = inject(AdminApi);
  private readonly sesion = inject(SesionAdmin);

  readonly nombreRestaurante = computed(() => this.sesion.sesion()?.restaurante ?? '');

  readonly datos = signal<ReservasDelDiaDto | null>(null);
  readonly cargando = signal(true);
  readonly error = signal('');
  /** Id de la reserva que se está confirmando o cancelando. */
  readonly actualizando = signal<number | null>(null);
  filtroEstado = signal('Todas');

  readonly reservas = computed(() => this.datos()?.reservas ?? []);
  readonly reservasHoy = computed(() => this.datos()?.resumen.reservas_hoy ?? 0);
  readonly mesasDisponibles = computed(() => this.datos()?.resumen.mesas_disponibles ?? 0);
  readonly mesasTotales = computed(() => this.datos()?.resumen.mesas_totales ?? 0);
  readonly ocupacion = computed(() => this.datos()?.resumen.ocupacion ?? 0);
  readonly pendientes = computed(() => this.datos()?.resumen.pendientes ?? 0);

  readonly fechaTexto = computed(() => {
    const fecha = this.datos()?.fecha;
    if (!fecha) return '';
    const [y, m, d] = fecha.split('-').map(Number);
    const texto = new Date(y, m - 1, d).toLocaleDateString('es-CO', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    });
    return texto.charAt(0).toUpperCase() + texto.slice(1);
  });

  readonly reservasFiltradas = computed(() => {
    const filtro = this.filtroEstado();
    const lista = this.reservas();
    return filtro === 'Todas' ? lista : lista.filter((r) => r.estado === filtro);
  });

  constructor() {
    this.cargar();
  }

  cargar(): void {
    this.error.set('');
    this.api.reservasDelDia().subscribe({
      next: (datos) => {
        this.datos.set(datos);
        this.cargando.set(false);
      },
      error: (error: unknown) => {
        this.cargando.set(false);
        this.error.set(mensajeDeError(error, 'No pudimos cargar las reservas.'));
      },
    });
  }

  cambiarEstado(reserva: ReservaItem, estado: 'Confirmada' | 'Cancelada'): void {
    if (this.actualizando() !== null) return;
    this.error.set('');
    this.actualizando.set(reserva.id);
    this.api.cambiarEstado(reserva.id, estado).subscribe({
      next: () => {
        this.actualizando.set(null);
        this.cargar(); // refresca también el resumen del día
      },
      error: (error: unknown) => {
        this.actualizando.set(null);
        this.error.set(mensajeDeError(error));
      },
    });
  }

  setFiltro(estado: string) {
    this.filtroEstado.set(estado);
  }

  getEstadoClass(estado: string): string {
    switch (estado) {
      case 'Confirmada':
        return 'bg-success/15 text-success';
      case 'Pendiente':
        return 'bg-primary/10 text-primary';
      case 'Cancelada':
        return 'bg-error/15 text-error';
      default:
        return '';
    }
  }
}
