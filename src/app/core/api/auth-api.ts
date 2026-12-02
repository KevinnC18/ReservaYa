import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { API_BASE } from './api.config';
import { LoginRespuestaDto } from './api.models';

@Injectable({ providedIn: 'root' })
export class AuthApi {
  private readonly http = inject(HttpClient);

  login(usuario: string, password: string): Observable<LoginRespuestaDto> {
    return this.http.post<LoginRespuestaDto>(`${API_BASE}/auth/login`, { usuario, password });
  }
}
