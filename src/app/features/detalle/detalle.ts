import { Component, DestroyRef, computed, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { EMPTY, Subject, catchError, combineLatest, startWith, switchMap, tap } from 'rxjs';

import { DisponibilidadDto } from '../../core/api/api.models';
import { EstadoCarga, conEstado } from '../../core/api/estado-carga';
import { ReservasApi } from '../../core/api/reservas-api';
import { RestaurantesApi } from '../../core/api/restaurantes-api';
import { EstadoCargaComponent } from '../../core/ui/estado-carga';
import { RestaurantesData } from '../../data/restaurantes.interface';
import { ReservationService } from '../../services/reservation.service';

type AvisoDisponibilidad = { tipo: 'libre' | 'sin-cupo' | 'neutro'; texto: string };

/** Fecha de hoy en hora local (yyyy-mm-dd), para el mínimo del selector. */
function hoyLocal(): string {
  const d = new Date();
  const mes = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mes}-${dia}`;
}

@Component({
  selector: 'app-detalle',
  imports: [CommonModule, RouterModule, FormsModule, EstadoCargaComponent],
  templateUrl: './detalle.html',
  styles: ``,
})
export class Detalle {
  private readonly api = inject(RestaurantesApi);
  private readonly reservasApi = inject(ReservasApi);
  private readonly router = inject(Router);
  private readonly svc = inject(ReservationService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly recarga$ = new Subject<void>();
  private readonly consulta$ = new Subject<{ slug: string; fecha: string; personas: number }>();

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

  readonly hoy = hoyLocal();

  selectedFecha = '';
  selectedHora = '20:00';
  selectedPersonas = 2;

  /** Franjas reales del restaurante para la fecha y el número de personas elegidos. */
  readonly disponibilidad = signal<DisponibilidadDto | null>(null);
  readonly consultando = signal(false);
  readonly fallaDisponibilidad = signal(false);
  private readonly fechaElegida = signal('');

  reviews = [
    { name: 'Carlos M.', time: 'hace 2 días', comment: 'Excelente comida y servicio impecable.' },
    { name: 'Ana P.', time: 'hace 1 semana', comment: 'Muy buena relación calidad-precio.' },
    { name: 'Luis F.', time: 'hace 2 semanas', comment: 'El ambiente es increíble.' },
  ];

  /** Horas de respaldo mientras no hay una disponibilidad consultada. */
  times = ['12:00', '13:00', '14:00', '19:00', '19:30', '20:00', '20:30', '21:00'];
  guestsOptions = [1, 2, 3, 4, 5, 6, 7, 8];

  readonly horasLibres = computed(
    () => this.disponibilidad()?.franjas.filter((f) => f.estado === 'libre').map((f) => f.hora) ?? [],
  );

  readonly horasOfrecidas = computed(() => (this.disponibilidad() ? this.horasLibres() : this.times));

  readonly sinCupo = computed(() => this.disponibilidad() !== null && this.horasLibres().length === 0);

  readonly aviso = computed<AvisoDisponibilidad>(() => {
    if (!this.fechaElegida()) return { tipo: 'neutro', texto: 'Elige una fecha para ver la disponibilidad.' };
    if (this.consultando()) return { tipo: 'neutro', texto: 'Consultando disponibilidad…' };
    const dispo = this.disponibilidad();
    if (!dispo) {
      return this.fallaDisponibilidad()
        ? { tipo: 'neutro', texto: 'No pudimos consultar la disponibilidad. Puedes intentar reservar igual.' }
        : { tipo: 'neutro', texto: 'Elige una fecha para ver la disponibilidad.' };
    }
    switch (dispo.motivo) {
      case 'cerrado':
        return { tipo: 'sin-cupo', texto: 'El restaurante no atiende ese día.' };
      case 'bloqueado':
        return { tipo: 'sin-cupo', texto: dispo.mensaje ?? 'Ese día no hay reservas disponibles.' };
      case 'grupo_grande':
        return { tipo: 'sin-cupo', texto: 'Para un grupo tan grande llama directamente al restaurante.' };
      case 'sin_mesas':
        return { tipo: 'sin-cupo', texto: 'No hay mesas para esa cantidad de personas.' };
    }
    return this.horasLibres().length
      ? { tipo: 'libre', texto: 'Mesas disponibles para esta selección' }
      : { tipo: 'sin-cupo', texto: 'No quedan mesas para esa fecha. Prueba otro día.' };
  });

  readonly puedeReservar = computed(
    () => !!this.restaurante() && !!this.fechaElegida() && !this.consultando() && !this.sinCupo(),
  );

  constructor() {
    this.consulta$
      .pipe(
        tap(() => {
          this.consultando.set(true);
          this.fallaDisponibilidad.set(false);
        }),
        switchMap(({ slug, fecha, personas }) =>
          this.reservasApi.disponibilidad(slug, fecha, personas).pipe(
            catchError(() => {
              this.disponibilidad.set(null);
              this.fallaDisponibilidad.set(true);
              this.consultando.set(false);
              return EMPTY;
            }),
          ),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((dispo) => {
        this.disponibilidad.set(dispo);
        this.consultando.set(false);
        const libres = this.horasLibres();
        if (libres.length && !libres.includes(this.selectedHora)) this.selectedHora = libres[0];
      });
  }

  cambiarFecha(fecha: string): void {
    this.selectedFecha = fecha;
    this.fechaElegida.set(fecha);
    this.consultar();
  }

  cambiarPersonas(personas: number | string): void {
    this.selectedPersonas = Number(personas);
    this.consultar();
  }

  private consultar(): void {
    const restaurante = this.restaurante();
    if (!restaurante || !this.selectedFecha) {
      this.disponibilidad.set(null);
      return;
    }
    this.consulta$.next({
      slug: restaurante.slug,
      fecha: this.selectedFecha,
      personas: this.selectedPersonas,
    });
  }

  recargar(): void {
    this.recarga$.next();
  }

  hacerReserva(): void {
    const restaurante = this.restaurante();
    if (!restaurante || !this.puedeReservar()) return;
    this.svc.restaurante.set(restaurante);
    this.svc.restauranteId.set(restaurante.id);
    this.svc.fecha.set(this.selectedFecha);
    this.svc.hora.set(this.selectedHora);
    this.svc.personas.set(Number(this.selectedPersonas));
    this.router.navigate(['/reserva']);
  }
}
