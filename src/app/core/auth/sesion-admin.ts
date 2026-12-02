import { Injectable, computed, signal } from '@angular/core';

import { LoginRespuestaDto } from '../api/api.models';

export interface SesionGuardada {
  token: string;
  vence: string;
  usuario: string;
  restaurante: string;
  slug: string;
}

const CLAVE = 'reservaya.sesion-admin';

/**
 * Sesión del administrador. El token vive solo en esta pestaña (sessionStorage) o,
 * si el usuario marca "recordar", en el navegador (localStorage).
 */
@Injectable({ providedIn: 'root' })
export class SesionAdmin {
  private readonly datos = signal<SesionGuardada | null>(this.leer());

  readonly sesion = this.datos.asReadonly();
  readonly activa = computed(() => {
    const s = this.datos();
    return s !== null && new Date(s.vence).getTime() > Date.now();
  });
  readonly token = computed(() => (this.activa() ? this.datos()!.token : null));

  iniciar(respuesta: LoginRespuestaDto, recordar: boolean): void {
    const sesion: SesionGuardada = {
      token: respuesta.token,
      vence: respuesta.vence,
      usuario: respuesta.usuario,
      restaurante: respuesta.restaurante,
      slug: respuesta.slug,
    };
    this.datos.set(sesion);
    this.borrarAlmacen();
    try {
      (recordar ? localStorage : sessionStorage).setItem(CLAVE, JSON.stringify(sesion));
    } catch {
      /* almacenamiento no disponible: la sesión queda solo en memoria */
    }
  }

  cerrar(): void {
    this.datos.set(null);
    this.borrarAlmacen();
  }

  private borrarAlmacen(): void {
    try {
      sessionStorage.removeItem(CLAVE);
      localStorage.removeItem(CLAVE);
    } catch {
      /* sin almacenamiento */
    }
  }

  private leer(): SesionGuardada | null {
    try {
      const texto = sessionStorage.getItem(CLAVE) ?? localStorage.getItem(CLAVE);
      return texto ? (JSON.parse(texto) as SesionGuardada) : null;
    } catch {
      return null;
    }
  }
}
