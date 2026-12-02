import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { EstadisticasDto } from '../../../../core/api/api.models';
import { Estadisticas } from './estadisticas';

const DATOS: EstadisticasDto = {
  reservas_mes: 4,
  ocupacion_promedio: 21,
  calificacion: 4.5,
  ocupacion_semanal: [
    { dia: 'Lun', porcentaje: 50 },
    { dia: 'Mar', porcentaje: 100 },
    { dia: 'Mié', porcentaje: 0 },
    { dia: 'Jue', porcentaje: 0 },
    { dia: 'Vie', porcentaje: 0 },
    { dia: 'Sáb', porcentaje: 0 },
    { dia: 'Dom', porcentaje: 0 },
  ],
  franjas: [
    { hora: '19:00', reservas: 1 },
    { hora: '20:30', reservas: 3 },
  ],
};

describe('Estadisticas', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [Estadisticas],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  function crear() {
    const fixture = TestBed.createComponent(Estadisticas);
    http.expectOne('/api/v1/admin/estadisticas').flush(DATOS);
    return fixture.componentInstance;
  }

  it('carga las estadísticas desde la API', () => {
    const c = crear();
    expect(c.reservasMes()).toBe(4);
    expect(c.ocupacionPromedio()).toBe(21);
    expect(c.calificacion()).toBe(4.5);
    expect(c.ocupacionSemanal().length).toBe(7);
    expect(c.cargando()).toBe(false);
  });

  it('encuentra la hora más pedida y escala las barras', () => {
    const c = crear();
    expect(c.franjaTop()).toEqual({ hora: '20:30', reservas: 3 });
    expect(c.getFranjaWidth(3)).toBe('100%');
    expect(c.getFranjaWidth(1)).toBe(`${(1 / 3) * 100}%`);
  });

  it('getBarHeight calcula la altura en px', () => {
    const c = crear();
    expect(c.getBarHeight(100)).toBe('90px');
    expect(c.getBarHeight(50)).toBe('45px');
  });

  it('sin franjas no hay hora más pedida ni divide por cero', () => {
    const fixture = TestBed.createComponent(Estadisticas);
    http.expectOne('/api/v1/admin/estadisticas').flush({ ...DATOS, franjas: [] });
    expect(fixture.componentInstance.franjaTop()).toBeNull();
    expect(fixture.componentInstance.getFranjaWidth(0)).toBe('0%');
  });

  it('muestra un error si la API falla', () => {
    const fixture = TestBed.createComponent(Estadisticas);
    http.expectOne('/api/v1/admin/estadisticas').flush(null, { status: 400, statusText: 'Bad Request' });
    expect(fixture.componentInstance.error()).toBeTruthy();
  });
});
