import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { DTO_TERRAZA } from '../../../../../testing/restaurante.fixture';
import { Restaurantes } from './restaurantes';

describe('Restaurantes', () => {
  it('muestra solo los populares de la API', async () => {
    await TestBed.configureTestingModule({
      imports: [Restaurantes],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    const http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(Restaurantes);
    fixture.detectChanges();
    http
      .expectOne('/api/v1/restaurantes')
      .flush([DTO_TERRAZA, { ...DTO_TERRAZA, id: 9, slug: 'otro', nombre: 'Otro', popular: false }]);
    fixture.detectChanges();
    expect(fixture.componentInstance.populares().map((r) => r.slug)).toEqual(['la-terraza']);
    expect(fixture.nativeElement.textContent).toContain('Popular');
    http.verify();
  });
});
