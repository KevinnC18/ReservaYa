import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

import { RestaurantesData } from '../../data/restaurantes.interface';
import { API_BASE } from './api.config';
import { RestauranteDto, toRestauranteData } from './api.models';
import { reintentarSiServidorDormido } from './estado-carga';

export interface FiltrosCatalogo {
  q?: string;
  zona?: string;
  categorias?: string[];
  precio?: number | null;
  ratingMin?: number | null;
}

@Injectable({ providedIn: 'root' })
export class RestaurantesApi {
  private readonly http = inject(HttpClient);

  listar(filtros: FiltrosCatalogo = {}): Observable<RestaurantesData[]> {
    let params = new HttpParams();
    const q = filtros.q?.trim();
    const zona = filtros.zona?.trim();
    if (q) params = params.set('q', q);
    if (zona) params = params.set('zona', zona);
    for (const categoria of filtros.categorias ?? []) {
      params = params.append('categoria', categoria);
    }
    if (filtros.precio != null) params = params.set('precio', filtros.precio);
    if (filtros.ratingMin != null) params = params.set('rating_min', filtros.ratingMin);
    return this.http
      .get<RestauranteDto[]>(`${API_BASE}/restaurantes`, { params })
      .pipe(
        reintentarSiServidorDormido(),
        map((lista) => lista.map(toRestauranteData)),
      );
  }

  obtener(slug: string): Observable<RestaurantesData> {
    return this.http
      .get<RestauranteDto>(`${API_BASE}/restaurantes/${encodeURIComponent(slug)}`)
      .pipe(reintentarSiServidorDormido(), map(toRestauranteData));
  }
}
