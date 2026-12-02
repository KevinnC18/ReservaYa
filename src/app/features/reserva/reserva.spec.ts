import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { vi } from 'vitest';

import { toRestauranteData } from '../../core/api/api.models';
import { ReservationService } from '../../services/reservation.service';
import { DTO_TERRAZA } from '../../../testing/restaurante.fixture';
import { Reserva } from './reserva';

const URL = '/api/v1/restaurantes/la-terraza/reservas';

const RESPUESTA = {
  codigo: 'RY-20261110-1234',
  restaurante: 'La Terraza',
  slug: 'la-terraza',
  ubicacion: 'El Poblado, Medellín',
  fecha: '2026-11-10',
  hora: '19:30',
  personas: 2,
  mesa: 'Mesa 1',
  estado: 'Confirmada',
  nombre: 'Leonardo',
  correo: 'leo@test.com',
};

describe('Reserva', () => {
  let http: HttpTestingController;
  let router: Router;
  let svc: ReservationService;

  function crear(conRestaurante = true) {
    svc = TestBed.inject(ReservationService);
    if (conRestaurante) {
      svc.restaurante.set(toRestauranteData(DTO_TERRAZA));
      svc.fecha.set('2026-11-10');
      svc.hora.set('19:30');
      svc.personas.set(2);
    }
    return TestBed.createComponent(Reserva).componentInstance;
  }

  function llenar(c: Reserva) {
    c.aceptaTerminos = true;
    c.nombre = 'Leonardo';
    c.telefono = '3001234567';
    c.correo = 'leo@test.com';
    c.notas = 'Cumpleaños';
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [Reserva],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    // No hay rutas registradas en la prueba: se simula la navegación en vez de hacerla.
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
  });

  afterEach(() => http.verify());

  it('usa el restaurante elegido en el detalle', () => {
    const c = crear();
    expect(c.restaurante().name).toBe('La Terraza');
  });

  it('sin restaurante elegido, vuelve a la búsqueda', () => {
    const spy = vi.spyOn(router, 'navigate');
    crear(false);
    expect(spy).toHaveBeenCalledWith(['/busqueda']);
  });

  it('debe inicializar el formulario vacío', () => {
    const c = crear();
    expect(c.nombre).toBe('');
    expect(c.telefono).toBe('');
    expect(c.correo).toBe('');
    expect(c.notas).toBe('');
    expect(c.aceptaTerminos).toBeFalsy();
  });

  it('NO envía nada si los términos no están aceptados', () => {
    const c = crear();
    c.aceptaTerminos = false;
    c.confirmarReserva();
    http.expectNone(URL);
  });

  it('crea la reserva en la API y navega a /confirmacion con el código del servidor', () => {
    const c = crear();
    const spy = vi.spyOn(router, 'navigate');
    llenar(c);
    c.confirmarReserva();
    expect(c.enviando()).toBe(true);

    const req = http.expectOne(URL);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      fecha: '2026-11-10',
      hora: '19:30',
      personas: 2,
      nombre: 'Leonardo',
      telefono: '3001234567',
      correo: 'leo@test.com',
      notas: 'Cumpleaños',
    });
    req.flush(RESPUESTA);

    expect(svc.codigoReserva()).toBe('RY-20261110-1234');
    expect(svc.mesa()).toBe('Mesa 1');
    expect(c.enviando()).toBe(false);
    expect(spy).toHaveBeenCalledWith(['/confirmacion']);
  });

  it('muestra el motivo si ya no quedan mesas y no navega', () => {
    const c = crear();
    const spy = vi.spyOn(router, 'navigate');
    llenar(c);
    c.confirmarReserva();
    http.expectOne(URL).flush({ detail: 'sin_mesa_disponible' }, { status: 409, statusText: 'Conflict' });

    expect(c.error()).toContain('Ya no quedan mesas');
    expect(c.enviando()).toBe(false);
    expect(spy).not.toHaveBeenCalledWith(['/confirmacion']);
  });

  it('no envía dos veces mientras espera la respuesta', () => {
    const c = crear();
    llenar(c);
    c.confirmarReserva();
    c.confirmarReserva();
    http.expectOne(URL).flush(RESPUESTA);
  });

  it('vuelve al detalle del restaurante', () => {
    const c = crear();
    const spy = vi.spyOn(router, 'navigate');
    c.backToDetalle();
    expect(spy).toHaveBeenCalledWith(['/detalle', 'la-terraza']);
  });
});
