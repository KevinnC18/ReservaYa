import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { vi } from 'vitest';

import { toRestauranteData } from '../../core/api/api.models';
import { DTO_TERRAZA } from '../../../testing/restaurante.fixture';
import { ReservationService } from '../../services/reservation.service';
import { Confirmacion } from './confirmacion';

describe('Confirmacion', () => {
  let fixture: ComponentFixture<Confirmacion>;
  let router: Router;
  let svc: ReservationService;

  function crear(conReserva: boolean) {
    svc = TestBed.inject(ReservationService);
    if (conReserva) {
      svc.restaurante.set(toRestauranteData(DTO_TERRAZA));
      svc.registrarReserva({
        codigo: 'RY-20261110-1234',
        restaurante: 'La Terraza',
        slug: 'la-terraza',
        ubicacion: 'El Poblado, Medellín',
        fecha: '2026-11-10',
        hora: '19:30',
        personas: 2,
        mesa: 'Mesa 1',
        estado: 'Confirmada',
        nombre: 'Juan García',
        correo: 'juan@correo.com',
      });
    }
    fixture = TestBed.createComponent(Confirmacion);
    return fixture.componentInstance;
  }

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [Confirmacion], providers: [provideRouter([])] });
    router = TestBed.inject(Router);
  });

  it('muestra el código y la mesa que asignó el servidor', async () => {
    const c = crear(true);
    await fixture.whenStable();
    const texto = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(c.svc.codigoReserva()).toBe('RY-20261110-1234');
    expect(texto).toContain('RY-20261110-1234');
    expect(texto).toContain('Mesa 1');
    expect(c.restaurante().name).toBe('La Terraza');
    expect(c.restaurante().phone).toBeTruthy();
  });

  it('sin una reserva hecha, vuelve al inicio', () => {
    const spy = vi.spyOn(router, 'navigate');
    crear(false);
    expect(spy).toHaveBeenCalledWith(['/inicio']);
  });

  it('debe navegar a /inicio al volver al inicio', () => {
    const c = crear(true);
    const spy = vi.spyOn(router, 'navigate');
    c.volverAlInicio();
    expect(spy).toHaveBeenCalledWith(['/inicio']);
  });
});
