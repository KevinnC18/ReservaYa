import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { AdminApi } from '../../../../core/api/admin-api';
import { PerfilDto } from '../../../../core/api/api.models';
import { mensajeDeError } from '../../../../core/api/errores-api';

const PERFIL_VACIO: PerfilDto = {
  nombre: '', categoria: '', descripcion: '', direccion: '', telefono: '',
  web: '', horario: '', capacidad: 0, precio: '$$', imagen: '',
};

@Component({
  selector: 'app-perfil',
  imports: [FormsModule],
  templateUrl: './perfil.html',
  styles: ``,
})
export class Perfil {
  private readonly api = inject(AdminApi);

  guardado = signal(false);
  cargando = signal(true);
  guardando = signal(false);
  error = signal('');

  perfil: PerfilDto = { ...PERFIL_VACIO };

  constructor() {
    this.cargar();
  }

  cargar(): void {
    this.error.set('');
    this.api.perfil().subscribe({
      next: (perfil) => {
        this.perfil = { ...perfil };
        this.cargando.set(false);
      },
      error: (error: unknown) => {
        this.cargando.set(false);
        this.error.set(mensajeDeError(error, 'No pudimos cargar el perfil.'));
      },
    });
  }

  guardar() {
    if (this.guardando()) return;
    this.error.set('');
    this.guardando.set(true);
    this.api.guardarPerfil(this.perfil).subscribe({
      next: (perfil) => {
        this.perfil = { ...perfil };
        this.guardando.set(false);
        this.guardado.set(true);
        setTimeout(() => this.guardado.set(false), 2500);
      },
      error: (error: unknown) => {
        this.guardando.set(false);
        this.error.set(mensajeDeError(error, 'No pudimos guardar los cambios.'));
      },
    });
  }
}
