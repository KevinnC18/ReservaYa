import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { API_BASE } from './api.config';
import { EstadisticasDto, PerfilDto, ReservaPanelDto, ReservasDelDiaDto } from './api.models';
import { reintentarSiServidorDormido } from './estado-carga';

/** Panel del administrador. El token lo agrega authInterceptor. */
@Injectable({ providedIn: 'root' })
export class AdminApi {
  private readonly http = inject(HttpClient);

  reservasDelDia(fecha?: string): Observable<ReservasDelDiaDto> {
    const params = fecha ? new HttpParams().set('fecha', fecha) : undefined;
    return this.http
      .get<ReservasDelDiaDto>(`${API_BASE}/admin/reservas`, { params })
      .pipe(reintentarSiServidorDormido());
  }

  cambiarEstado(id: number, estado: 'Confirmada' | 'Cancelada'): Observable<ReservaPanelDto> {
    return this.http.patch<ReservaPanelDto>(`${API_BASE}/admin/reservas/${id}`, { estado });
  }

  estadisticas(): Observable<EstadisticasDto> {
    return this.http
      .get<EstadisticasDto>(`${API_BASE}/admin/estadisticas`)
      .pipe(reintentarSiServidorDormido());
  }

  perfil(): Observable<PerfilDto> {
    return this.http.get<PerfilDto>(`${API_BASE}/admin/restaurante`).pipe(reintentarSiServidorDormido());
  }

  guardarPerfil(perfil: PerfilDto): Observable<PerfilDto> {
    return this.http.put<PerfilDto>(`${API_BASE}/admin/restaurante`, perfil);
  }
}
