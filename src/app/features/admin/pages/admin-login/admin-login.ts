import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthApi } from '../../../../core/api/auth-api';
import { mensajeDeError } from '../../../../core/api/errores-api';
import { SesionAdmin } from '../../../../core/auth/sesion-admin';
import { RESTAURANTES } from '../../../../data/restaurantes.data';

@Component({
  selector: 'app-admin-login',
  imports: [FormsModule, RouterLink],
  templateUrl: './admin-login.html',
  styles: ``,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminLogin {
  private readonly router = inject(Router);
  private readonly authApi = inject(AuthApi);
  private readonly sesion = inject(SesionAdmin);

  // Encabezado decorativo de la pantalla de acceso (antes de iniciar sesión no se sabe qué restaurante es).
  readonly restaurante = RESTAURANTES.find((r) => r.id === 1) ?? RESTAURANTES[0];

  private readonly credencialesPorDefecto = {
    usuario: 'La Terraza',
    password: 'odSNbjUkLKyDSRvh0MhE5toZXJQ7ZhD3xobi2y9r72k=',
  } as const;

  usuario = signal<string>(this.credencialesPorDefecto.usuario);
  password = signal<string>(this.credencialesPorDefecto.password);
  mostrarPassword = signal(false);
  cargando = signal(false);
  errorMensaje = signal('');
  recordarme = signal(true);

  constructor() {
    // Con una sesión vigente no hace falta volver a iniciar sesión.
    if (this.sesion.activa()) void this.router.navigate(['/admin']);
  }

  toggleMostrarPassword() {
    this.mostrarPassword.update((v) => !v);
  }

  rellenarCredenciales() {
    this.usuario.set(this.credencialesPorDefecto.usuario);
    this.password.set(this.credencialesPorDefecto.password);
    this.errorMensaje.set('');
  }

  iniciarSesion() {
    const user = this.usuario().trim();
    const pass = this.password();

    this.errorMensaje.set('');

    if (!user || !pass) {
      this.errorMensaje.set('Por favor completa todos los campos.');
      return;
    }

    this.cargando.set(true);
    this.authApi.login(user, pass).subscribe({
      next: (respuesta) => {
        this.sesion.iniciar(respuesta, this.recordarme());
        this.cargando.set(false);
        void this.router.navigate(['/admin']);
      },
      error: (error: unknown) => {
        this.cargando.set(false);
        this.errorMensaje.set(mensajeDeError(error, 'No pudimos iniciar sesión. Inténtalo de nuevo.'));
      },
    });
  }
}
