import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { codigoDeError, mensajeDeError } from './errores-api';
import { ReservasApi } from './reservas-api';

describe('ReservasApi', () => {
  let api: ReservasApi;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    api = TestBed.inject(ReservasApi);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('consulta la disponibilidad con fecha y personas', () => {
    api.disponibilidad('la-terraza', '2026-11-10', 2).subscribe((d) => {
      expect(d.franjas[0].hora).toBe('19:00');
    });
    const req = http.expectOne((r) => r.url === '/api/v1/restaurantes/la-terraza/disponibilidad');
    expect(req.request.params.get('fecha')).toBe('2026-11-10');
    expect(req.request.params.get('personas')).toBe('2');
    req.flush({ fecha: '2026-11-10', personas: 2, franjas: [{ hora: '19:00', estado: 'libre' }], motivo: null, mensaje: null });
  });

  it('crea una reserva con POST', () => {
    const datos = { fecha: '2026-11-10', hora: '19:00', personas: 2, nombre: 'Ana', telefono: '3001234567', correo: 'a@b.co', notas: '' };
    api.crear('la-terraza', datos).subscribe((r) => expect(r.codigo).toBe('RY-1'));
    const req = http.expectOne('/api/v1/restaurantes/la-terraza/reservas');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(datos);
    req.flush({ codigo: 'RY-1' });
  });

  it('codifica el slug en la URL', () => {
    api.crear('a b', {} as never).subscribe();
    http.expectOne('/api/v1/restaurantes/a%20b/reservas').flush({});
  });
});

describe('errores de la API', () => {
  const error = (status: number, cuerpo: unknown) =>
    new HttpErrorResponse({ status, error: cuerpo, statusText: 'x' });

  it('lee el código de negocio de la respuesta', () => {
    expect(codigoDeError(error(409, { detail: 'sin_mesa_disponible' }))).toBe('sin_mesa_disponible');
    expect(codigoDeError(error(422, { detail: [{ msg: 'x' }] }))).toBeNull();
    expect(codigoDeError(new Error('x'))).toBeNull();
  });

  it('traduce cada código a un mensaje para el usuario', () => {
    expect(mensajeDeError(error(409, { detail: 'fuera_de_horario' }))).toContain('no atiende');
    expect(mensajeDeError(error(409, { detail: 'sin_mesa_disponible' }))).toContain('Ya no quedan mesas');
    expect(mensajeDeError(error(422, { detail: 'fecha_fuera_de_rango' }))).toContain('fecha');
    expect(mensajeDeError(error(401, { detail: 'credenciales_invalidas' }))).toContain('incorrectos');
  });

  it('da mensajes genéricos para validación y fallas del servidor', () => {
    expect(mensajeDeError(error(422, { detail: [] }))).toContain('Revisa los datos');
    expect(mensajeDeError(error(0, null))).toContain('servidor');
    expect(mensajeDeError(error(503, null))).toContain('servidor');
    expect(mensajeDeError(error(404, { detail: 'otra' }), 'Mi mensaje')).toBe('Mi mensaje');
  });
});
