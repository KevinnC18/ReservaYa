import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';

import { AdminApi } from '../../../../core/api/admin-api';
import { EstadisticasDto } from '../../../../core/api/api.models';
import { mensajeDeError } from '../../../../core/api/errores-api';
import { SesionAdmin } from '../../../../core/auth/sesion-admin';

export interface DiaSemana {
  dia: string;
  porcentaje: number;
}

export interface FranjaHoraria {
  hora: string;
  reservas: number;
}

@Component({
  selector: 'app-estadisticas',
  imports: [],
  templateUrl: './estadisticas.html',
  styles: ``,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Estadisticas {
  private readonly api = inject(AdminApi);
  private readonly sesion = inject(SesionAdmin);

  readonly nombreRestaurante = computed(() => this.sesion.sesion()?.restaurante ?? '');

  readonly datos = signal<EstadisticasDto | null>(null);
  readonly cargando = signal(true);
  readonly error = signal('');

  readonly reservasMes = computed(() => this.datos()?.reservas_mes ?? 0);
  readonly calificacion = computed(() => this.datos()?.calificacion ?? 0);
  readonly ocupacionPromedio = computed(() => this.datos()?.ocupacion_promedio ?? 0);
  readonly ocupacionSemanal = computed<DiaSemana[]>(() => this.datos()?.ocupacion_semanal ?? []);
  readonly franjas = computed<FranjaHoraria[]>(() => this.datos()?.franjas ?? []);

  readonly maxFranja = computed(() => Math.max(1, ...this.franjas().map((f) => f.reservas)));

  /** Hora con más reservas en el mes. */
  readonly franjaTop = computed(() => {
    const lista = this.franjas();
    if (!lista.length) return null;
    return lista.reduce((a, b) => (b.reservas > a.reservas ? b : a));
  });

  constructor() {
    this.cargar();
  }

  cargar(): void {
    this.error.set('');
    this.api.estadisticas().subscribe({
      next: (datos) => {
        this.datos.set(datos);
        this.cargando.set(false);
      },
      error: (error: unknown) => {
        this.cargando.set(false);
        this.error.set(mensajeDeError(error, 'No pudimos cargar las estadísticas.'));
      },
    });
  }

  getBarHeight(porcentaje: number): string {
    return porcentaje * 0.9 + 'px';
  }

  getFranjaWidth(reservas: number): string {
    return (reservas / this.maxFranja()) * 100 + '%';
  }
}
