import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, UrlTree, provideRouter } from '@angular/router';
import { vi } from 'vitest';

import { adminGuard } from './admin.guard';
import { authInterceptor } from './auth.interceptor';
import { SesionAdmin } from './sesion-admin';

const LOGIN = {
  token: 'abc.def',
  tipo: 'Bearer',
  vence: new Date(Date.now() + 3_600_000).toISOString(),
  usuario: 'laterraza',
  restaurante: 'La Terraza',
  slug: 'la-terraza',
};

describe('SesionAdmin', () => {
  beforeEach(() => {
    sessionStorage.clear();
    localStorage.clear();
    TestBed.configureTestingModule({});
  });

  it('sin iniciar sesión no está activa ni tiene token', () => {
    const s = TestBed.inject(SesionAdmin);
    expect(s.activa()).toBe(false);
    expect(s.token()).toBeNull();
  });

  it('al iniciar sesión guarda el token solo en la pestaña', () => {
    const s = TestBed.inject(SesionAdmin);
    s.iniciar(LOGIN, false);
    expect(s.activa()).toBe(true);
    expect(s.token()).toBe('abc.def');
    expect(sessionStorage.getItem('reservaya.sesion-admin')).toContain('abc.def');
    expect(localStorage.getItem('reservaya.sesion-admin')).toBeNull();
  });

  it('con "recordar" lo guarda en el navegador', () => {
    TestBed.inject(SesionAdmin).iniciar(LOGIN, true);
    expect(localStorage.getItem('reservaya.sesion-admin')).toContain('abc.def');
    expect(sessionStorage.getItem('reservaya.sesion-admin')).toBeNull();
  });

  it('una sesión vencida no cuenta como activa', () => {
    const s = TestBed.inject(SesionAdmin);
    s.iniciar({ ...LOGIN, vence: new Date(Date.now() - 1000).toISOString() }, false);
    expect(s.activa()).toBe(false);
    expect(s.token()).toBeNull();
  });

  it('cerrar borra la sesión de memoria y del almacenamiento', () => {
    const s = TestBed.inject(SesionAdmin);
    s.iniciar(LOGIN, true);
    s.cerrar();
    expect(s.activa()).toBe(false);
    expect(localStorage.getItem('reservaya.sesion-admin')).toBeNull();
  });

  it('recupera la sesión guardada al volver a abrir', () => {
    sessionStorage.setItem('reservaya.sesion-admin', JSON.stringify(LOGIN));
    expect(TestBed.inject(SesionAdmin).activa()).toBe(true);
  });
});

describe('adminGuard', () => {
  beforeEach(() => {
    sessionStorage.clear();
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  it('deja pasar con sesión vigente', () => {
    TestBed.inject(SesionAdmin).iniciar(LOGIN, false);
    const resultado = TestBed.runInInjectionContext(() => adminGuard({} as never, {} as never));
    expect(resultado).toBe(true);
  });

  it('sin sesión redirige al login', () => {
    const resultado = TestBed.runInInjectionContext(() => adminGuard({} as never, {} as never));
    expect(resultado instanceof UrlTree).toBe(true);
    expect(TestBed.inject(Router).serializeUrl(resultado as UrlTree)).toBe('/admin/login');
  });
});

describe('authInterceptor', () => {
  let http: HttpClient;
  let controller: HttpTestingController;

  beforeEach(() => {
    sessionStorage.clear();
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    controller = TestBed.inject(HttpTestingController);
  });

  afterEach(() => controller.verify());

  it('agrega el token a las rutas /admin', () => {
    TestBed.inject(SesionAdmin).iniciar(LOGIN, false);
    http.get('/api/v1/admin/reservas').subscribe();
    const req = controller.expectOne('/api/v1/admin/reservas');
    expect(req.request.headers.get('Authorization')).toBe('Bearer abc.def');
    req.flush({});
  });

  it('no manda el token a las rutas públicas', () => {
    TestBed.inject(SesionAdmin).iniciar(LOGIN, false);
    http.get('/api/v1/restaurantes').subscribe();
    const req = controller.expectOne('/api/v1/restaurantes');
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush([]);
  });

  it('si la API responde 401 cierra la sesión y vuelve al login', () => {
    const sesion = TestBed.inject(SesionAdmin);
    sesion.iniciar(LOGIN, false);
    const spy = vi.spyOn(TestBed.inject(Router), 'navigate');
    http.get('/api/v1/admin/reservas').subscribe({ error: () => undefined });
    controller
      .expectOne('/api/v1/admin/reservas')
      .flush({ detail: 'no_autenticado' }, { status: 401, statusText: 'Unauthorized' });
    expect(sesion.activa()).toBe(false);
    expect(spy).toHaveBeenCalledWith(['/admin/login']);
  });
});
