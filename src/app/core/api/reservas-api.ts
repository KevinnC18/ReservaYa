import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { API_BASE } from './api.config';
import { DisponibilidadDto, ReservaCreadaDto, ReservaCrearDto } from './api.models';
import { reintentarSiServidorDormido } from './estado-carga';

@Injectable({ providedIn: 'root' })
export class ReservasApi {
  private readonly http = inject(HttpClient);

  /** Franjas del día para un restaurante (libre / agotada). */
  disponibilidad(slug: string, fecha: string, personas: number): Observable<DisponibilidadDto> {
    const params = new HttpParams().set('fecha', fecha).set('personas', personas);
    return this.http
      .get<DisponibilidadDto>(`${API_BASE}/restaurantes/${encodeURIComponent(slug)}/disponibilidad`, {
        params,
      })
      .pipe(reintentarSiServidorDormido());
  }

  /** Crea la reserva: el servidor asigna la mesa y devuelve el código de confirmación. */
  crear(slug: string, datos: ReservaCrearDto): Observable<ReservaCreadaDto> {
    return this.http.post<ReservaCreadaDto>(
      `${API_BASE}/restaurantes/${encodeURIComponent(slug)}/reservas`,
      datos,
    );
  }
}
