import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { PerfilDto } from '../../../../core/api/api.models';
import { Perfil } from './perfil';

const PERFIL: PerfilDto = {
  nombre: 'La Terraza',
  categoria: 'Italiana',
  descripcion: 'Pasta artesanal',
  direccion: 'El Poblado, Medellín',
  telefono: '+57 604 234 5678',
  web: 'laterraza.com.co',
  horario: 'Lun-Dom 12:00-23:00',
  capacidad: 6,
  precio: '$$',
  imagen: 'https://ejemplo.com/a.jpg',
};

describe('Perfil', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [Perfil],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    vi.useRealTimers();
  });

  function crear() {
    const fixture = TestBed.createComponent(Perfil);
    http.expectOne('/api/v1/admin/restaurante').flush(PERFIL);
    return fixture.componentInstance;
  }

  it('carga el perfil desde la API', () => {
    const c = crear();
    expect(c.perfil.nombre).toBe('La Terraza');
    expect(c.perfil.capacidad).toBe(6);
    expect(c.cargando()).toBe(false);
  });

  it('guarda los cambios con PUT y muestra la confirmación', () => {
    vi.useFakeTimers();
    const c = crear();
    c.perfil.nombre = 'La Terraza Gourmet';
    c.guardar();
    expect(c.guardando()).toBe(true);

    const put = http.expectOne('/api/v1/admin/restaurante');
    expect(put.request.method).toBe('PUT');
    expect(put.request.body.nombre).toBe('La Terraza Gourmet');
    put.flush({ ...PERFIL, nombre: 'La Terraza Gourmet' });

    expect(c.guardando()).toBe(false);
    expect(c.guardado()).toBe(true);
    vi.advanceTimersByTime(2500);
    expect(c.guardado()).toBe(false);
  });

  it('muestra un error si los datos no son válidos', () => {
    const c = crear();
    c.guardar();
    http
      .expectOne('/api/v1/admin/restaurante')
      .flush({ detail: [{ msg: 'x' }] }, { status: 422, statusText: 'Unprocessable Entity' });
    expect(c.error()).toContain('Revisa los datos');
    expect(c.guardado()).toBe(false);
  });

  it('muestra un error si no se puede cargar', () => {
    const fixture = TestBed.createComponent(Perfil);
    http.expectOne('/api/v1/admin/restaurante').flush(null, { status: 400, statusText: 'Bad Request' });
    expect(fixture.componentInstance.error()).toBeTruthy();
  });
});
