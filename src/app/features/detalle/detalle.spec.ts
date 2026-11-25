import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';

import { DTO_TERRAZA } from '../../../testing/restaurante.fixture';
import { Detalle } from './detalle';

describe('Detalle', () => {
  let http: HttpTestingController;

  async function crear(slug: string) {
    await TestBed.configureTestingModule({
      imports: [Detalle],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(Detalle);
    fixture.componentRef.setInput('slug', slug);
    fixture.detectChanges();
    return fixture;
  }

  afterEach(() => http.verify());

  it('carga el restaurante por slug', async () => {
    const fixture = await crear('la-terraza');
    http.expectOne('/api/v1/restaurantes/la-terraza').flush(DTO_TERRAZA);
    fixture.detectChanges();
    expect(fixture.componentInstance.restaurante()?.name).toBe('La Terraza');
    expect(fixture.nativeElement.textContent).toContain('La Terraza');
  });

  it('muestra no encontrado ante 404', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const fixture = await crear('no-existe');
    http
      .expectOne('/api/v1/restaurantes/no-existe')
      .flush({ detail: 'restaurante_no_encontrado' }, { status: 404, statusText: 'Not Found' });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Este restaurante no existe');
  });
});
