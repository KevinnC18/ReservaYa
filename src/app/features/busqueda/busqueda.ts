import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, ParamMap, Router, RouterModule } from '@angular/router';
import { Subject, combineLatest, map, startWith, switchMap } from 'rxjs';

import { EstadoCarga, conEstado } from '../../core/api/estado-carga';
import { RestaurantesApi } from '../../core/api/restaurantes-api';
import { EstadoCargaComponent } from '../../core/ui/estado-carga';
import { RestaurantesData } from '../../data/restaurantes.interface';

export interface FiltrosBusqueda {
  zona: string;
  fecha: string;
  personas: number;
  categorias: string[];
  precio: number | null;
  ratingMin: number | null;
}

function numeroOpcional(valor: string | null): number | null {
  if (valor === null || valor.trim() === '') return null;
  const numero = Number(valor);
  return Number.isFinite(numero) ? numero : null;
}

export function leerFiltros(params: ParamMap): FiltrosBusqueda {
  return {
    zona: params.get('zona') ?? '',
    fecha: params.get('fecha') ?? '',
    personas: numeroOpcional(params.get('personas')) ?? 2,
    categorias: params.getAll('categoria'),
    precio: numeroOpcional(params.get('precio')),
    ratingMin: numeroOpcional(params.get('rating_min')),
  };
}

@Component({
  selector: 'app-busqueda',
  imports: [RouterModule, FormsModule, EstadoCargaComponent],
  templateUrl: './busqueda.html',
  styles: [
    '.search-card { min-height: var(--busqueda-card-height, 28rem); }',
  ],
})
export class Busqueda {
  private readonly api = inject(RestaurantesApi);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly recarga$ = new Subject<void>();

  readonly categoriasDisponibles = ['Italiana', 'Colombiana', 'Japonesa', 'Mariscos'];
  readonly preciosDisponibles = [1, 2, 3];
  readonly ratingsDisponibles = [4.5, 4, 3.5];
  readonly personasOpciones = [1, 2, 3, 4, 5, 6, 7, 8];

  readonly filtros = toSignal(this.route.queryParamMap.pipe(map(leerFiltros)), {
    requireSync: true,
  });

  readonly estado = toSignal(
    combineLatest([
      this.route.queryParamMap.pipe(map(leerFiltros)),
      this.recarga$.pipe(startWith(undefined)),
    ]).pipe(
      switchMap(([f]) =>
        conEstado(
          this.api.listar({
            zona: f.zona,
            categorias: f.categorias,
            precio: f.precio,
            ratingMin: f.ratingMin,
          }),
        ),
      ),
    ),
    { initialValue: { tipo: 'cargando', lento: false } as EstadoCarga<RestaurantesData[]> },
  );

  readonly resultados = computed(() => {
    const estado = this.estado();
    return estado.tipo === 'listo' ? estado.datos : [];
  });

  /** Campos de texto editables: se aplican al pulsar Buscar. */
  zona = this.filtros().zona;
  fecha = this.filtros().fecha;
  personas = this.filtros().personas;

  readonly hoy = new Date().toLocaleDateString('en-CA');

  precioEtiqueta(nivel: number): string {
    return '$'.repeat(nivel);
  }

  buscar(): void {
    this.aplicar({ zona: this.zona, fecha: this.fecha, personas: Number(this.personas) });
  }

  alternarCategoria(categoria: string, marcada: boolean): void {
    const actuales = this.filtros().categorias.filter((c) => c !== categoria);
    this.aplicar({ categorias: marcada ? [...actuales, categoria] : actuales });
  }

  elegirPrecio(precio: number | null): void {
    this.aplicar({ precio });
  }

  elegirRating(ratingMin: number | null): void {
    this.aplicar({ ratingMin });
  }

  limpiar(): void {
    this.zona = '';
    this.router.navigate([], { relativeTo: this.route, queryParams: {} });
  }

  recargar(): void {
    this.recarga$.next();
  }

  private aplicar(cambios: Partial<FiltrosBusqueda>): void {
    const f = { ...this.filtros(), ...cambios };
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        zona: f.zona.trim() || null,
        fecha: f.fecha || null,
        personas: f.personas,
        categoria: f.categorias.length ? f.categorias : null,
        precio: f.precio,
        rating_min: f.ratingMin,
      },
    });
  }
}
