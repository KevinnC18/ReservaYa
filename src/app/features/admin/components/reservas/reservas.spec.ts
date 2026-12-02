import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ReservasDelDiaDto } from '../../../../core/api/api.models';
import { Reservas } from './reservas';

const DIA: ReservasDelDiaDto = {
  fecha: '2026-11-09',
  resumen: { reservas_hoy: 2, mesas_totales: 6, mesas_disponibles: 4, ocupacion: 33, pendientes: 1 },
  reservas: [
    { id: 1, codigo: 'RY-1', cliente: 'Juan García', telefono: '+57 300', correo: 'j@c.co', hora: '19:00', personas: 2, mesa: 'Mesa 1', estado: 'Confirmada', notas: '' },
    { id: 2, codigo: 'RY-2', cliente: 'María López', telefono: '+57 310', correo: 'm@c.co', hora: '20:00', personas: 4, mesa: 'Mesa 3', estado: 'Pendiente', notas: '' },
    { id: 3, codigo: 'RY-3', cliente: 'Pedro Sosa', telefono: '+57 311', correo: 'p@c.co', hora: '13:00', personas: 2, mesa: 'Mesa 2', estado: 'Cancelada', notas: '' },
  ],
};

describe('Reservas', () => {
  let http: HttpTestingController;

  function crear() {
    const fixture = TestBed.createComponent(Reservas);
    http.expectOne('/api/v1/admin/reservas').flush(DIA);
    return fixture.componentInstance;
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [Reservas],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('carga las reservas y el resumen del día desde la API', () => {
    const c = crear();
    expect(c.reservas().length).toBe(3);
    expect(c.reservasHoy()).toBe(2);
    expect(c.mesasDisponibles()).toBe(4);
    expect(c.mesasTotales()).toBe(6);
    expect(c.ocupacion()).toBe(33);
    expect(c.pendientes()).toBe(1);
    expect(c.cargando()).toBe(false);
    expect(c.fechaTexto()).toContain('2026');
  });

  it('filtra las reservas por estado', () => {
    const c = crear();
    c.setFiltro('Pendiente');
    expect(c.reservasFiltradas().map((r) => r.id)).toEqual([2]);
    c.setFiltro('Todas');
    expect(c.reservasFiltradas().length).toBe(3);
  });

  it('confirma una reserva con PATCH y vuelve a cargar el día', () => {
    const c = crear();
    c.cambiarEstado(c.reservas()[1], 'Confirmada');
    expect(c.actualizando()).toBe(2);

    const patch = http.expectOne('/api/v1/admin/reservas/2');
    expect(patch.request.method).toBe('PATCH');
    expect(patch.request.body).toEqual({ estado: 'Confirmada' });
    patch.flush({ ...DIA.reservas[1], estado: 'Confirmada' });

    http.expectOne('/api/v1/admin/reservas').flush({
      ...DIA,
      resumen: { ...DIA.resumen, pendientes: 0 },
    });
    expect(c.actualizando()).toBeNull();
    expect(c.pendientes()).toBe(0);
  });

  it('muestra el mensaje de la API si el cambio de estado no es válido', () => {
    const c = crear();
    c.cambiarEstado(c.reservas()[2], 'Confirmada');
    http
      .expectOne('/api/v1/admin/reservas/3')
      .flush({ detail: 'cambio_de_estado_invalido' }, { status: 409, statusText: 'Conflict' });
    expect(c.error()).toContain('ya no admite');
    expect(c.actualizando()).toBeNull();
  });

  it('muestra un error si no se pueden cargar las reservas', () => {
    const fixture = TestBed.createComponent(Reservas);
    http
      .expectOne('/api/v1/admin/reservas')
      .flush({ detail: 'error' }, { status: 400, statusText: 'Bad Request' });
    expect(fixture.componentInstance.error()).toBeTruthy();
    expect(fixture.componentInstance.cargando()).toBe(false);
  });

  it('getEstadoClass devuelve la clase de cada estado', () => {
    const c = crear();
    expect(c.getEstadoClass('Confirmada')).toContain('success');
    expect(c.getEstadoClass('Pendiente')).toContain('primary');
    expect(c.getEstadoClass('Cancelada')).toContain('error');
    expect(c.getEstadoClass('otro')).toBe('');
  });
});
