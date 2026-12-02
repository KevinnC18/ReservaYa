import { Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';

import { EstadoCarga } from '../api/estado-carga';

@Component({
  selector: 'app-estado-carga',
  imports: [RouterLink],
  template: `
    @switch (estado().tipo) {
      @case ('cargando') {
        <div role="status" aria-live="polite" class="mx-auto w-full max-w-6xl px-4 py-10">
          <span class="sr-only">Cargando…</span>
          <div class="grid gap-6 md:grid-cols-3" aria-hidden="true">
            @for (i of [1, 2, 3]; track i) {
              <div class="h-64 animate-pulse rounded-2xl bg-chip-disabled"></div>
            }
          </div>
          @if (esLento()) {
            <p class="mt-6 text-center text-sm text-muted">
              Despertando el servidor… esto puede tardar unos segundos.
            </p>
          }
        </div>
      }
      @case ('error') {
        <div role="alert"
          class="mx-auto my-10 max-w-md rounded-2xl border border-[#F0EDE8] bg-light p-6 text-center shadow-sm">
          <svg class="mx-auto h-8 w-8 text-error-text" fill="none" viewBox="0 0 24 24" stroke="currentColor"
            stroke-width="1.5" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round"
              d="M12 9v3.75m0 3.75h.008M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p class="mt-3 text-base font-semibold text-dark">No pudimos cargar la información</p>
          <p class="mt-1 text-sm text-muted">Revisa tu conexión e inténtalo de nuevo.</p>
          <button type="button" (click)="reintentar.emit()"
            class="mt-5 inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl bg-primary-strong px-5 text-sm font-semibold text-light transition-colors duration-200 hover:bg-primary-strong-hover">
            Reintentar
          </button>
        </div>
      }
      @case ('no-encontrado') {
        <div class="mx-auto my-10 max-w-md rounded-2xl border border-[#F0EDE8] bg-light p-6 text-center shadow-sm">
          <p class="text-base font-semibold text-dark">{{ mensajeNoEncontrado() }}</p>
          <a routerLink="/busqueda"
            class="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl bg-primary-strong px-5 text-sm font-semibold text-light transition-colors duration-200 hover:bg-primary-strong-hover">
            Ver restaurantes
          </a>
        </div>
      }
    }
  `,
})
export class EstadoCargaComponent {
  readonly estado = input.required<EstadoCarga<unknown>>();
  readonly mensajeNoEncontrado = input('No encontramos lo que buscas.');
  readonly reintentar = output<void>();

  readonly esLento = computed(() => {
    const estado = this.estado();
    return estado.tipo === 'cargando' && estado.lento;
  });
}
