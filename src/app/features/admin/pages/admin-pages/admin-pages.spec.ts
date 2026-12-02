import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { vi } from 'vitest';

import { SesionAdmin } from '../../../../core/auth/sesion-admin';
import { AdminPages } from './admin-pages';

describe('AdminPages', () => {
  let component: AdminPages;
  let fixture: ComponentFixture<AdminPages>;
  let sesion: SesionAdmin;

  beforeEach(async () => {
    sessionStorage.clear();
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [AdminPages],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    sesion = TestBed.inject(SesionAdmin);
    sesion.iniciar(
      {
        token: 't',
        tipo: 'Bearer',
        vence: new Date(Date.now() + 3_600_000).toISOString(),
        usuario: 'laterraza',
        restaurante: 'La Terraza',
        slug: 'la-terraza',
      },
      false,
    );

    fixture = TestBed.createComponent(AdminPages);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('muestra el nombre del restaurante de la sesión', () => {
    expect(component.nombreRestaurante()).toBe('La Terraza');
  });

  it('debe iniciar en la sección "reservas"', () => {
    expect(component.seccionActiva()).toBe('reservas');
  });

  it('debe cambiar la sección activa correctamente', () => {
    component.setSeccion('estadisticas');
    expect(component.seccionActiva()).toBe('estadisticas');

    component.setSeccion('resenas');
    expect(component.seccionActiva()).toBe('resenas');

    component.setSeccion('perfil');
    expect(component.seccionActiva()).toBe('perfil');
  });

  it('debe tener las 4 secciones del menú', () => {
    expect(component.menu.map((item) => item.id)).toEqual([
      'reservas',
      'estadisticas',
      'resenas',
      'perfil',
    ]);
  });

  it('cerrar sesión borra la sesión y vuelve al login', () => {
    const spy = vi.spyOn(TestBed.inject(Router), 'navigate');
    component.cerrarSesion();
    expect(sesion.activa()).toBe(false);
    expect(spy).toHaveBeenCalledWith(['/admin/login']);
  });
});
