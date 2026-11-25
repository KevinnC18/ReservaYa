import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { DTO_TERRAZA } from '../../../testing/restaurante.fixture';
import { RestaurantesApi } from './restaurantes-api';

describe('RestaurantesApi', () => {
  let api: RestaurantesApi;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    api = TestBed.inject(RestaurantesApi);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('lista sin filtros', () => {
    let nombres: string[] = [];
    api.listar().subscribe((r) => (nombres = r.map((x) => x.name)));
    const req = http.expectOne((r) => r.url === '/api/v1/restaurantes');
    expect(req.request.params.keys()).toEqual([]);
    req.flush([DTO_TERRAZA]);
    expect(nombres).toEqual(['La Terraza']);
  });

  it('envía filtros como query params (categoría repetida, sin vacíos)', () => {
    api
      .listar({ q: '  ', zona: ' Laureles ', categorias: ['Italiana', 'Japonesa'], precio: 2, ratingMin: 4.5 })
      .subscribe();
    const req = http.expectOne((r) => r.url === '/api/v1/restaurantes');
    expect(req.request.params.has('q')).toBe(false);
    expect(req.request.params.get('zona')).toBe('Laureles');
    expect(req.request.params.getAll('categoria')).toEqual(['Italiana', 'Japonesa']);
    expect(req.request.params.get('precio')).toBe('2');
    expect(req.request.params.get('rating_min')).toBe('4.5');
    req.flush([]);
  });

  it('obtiene por slug codificado', () => {
    let slug = '';
    api.obtener('la-terraza').subscribe((r) => (slug = r.slug));
    http.expectOne('/api/v1/restaurantes/la-terraza').flush(DTO_TERRAZA);
    expect(slug).toBe('la-terraza');
  });
});
