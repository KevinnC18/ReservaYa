import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, convertToParamMap, provideRouter } from '@angular/router';

import { DTO_TERRAZA } from '../../../testing/restaurante.fixture';
import { Busqueda, leerFiltros } from './busqueda';

describe('leerFiltros', () => {
  it('lee filtros de la URL con valores por defecto', () => {
    expect(leerFiltros(convertToParamMap({ categoria: ['Italiana', 'Mariscos'], precio: '2' }))).toEqual({
      zona: '',
      fecha: '',
      personas: 2,
      categorias: ['Italiana', 'Mariscos'],
      precio: 2,
      ratingMin: null,
    });
    expect(leerFiltros(convertToParamMap({ precio: 'x', rating_min: '4.5' })).precio).toBeNull();
  });
});

describe('Busqueda', () => {
  let http: HttpTestingController;

  async function crear() {
    await TestBed.configureTestingModule({
      imports: [Busqueda],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(Busqueda);
    fixture.detectChanges();
    return fixture;
  }

  afterEach(() => http.verify());

  it('muestra los restaurantes de la API', async () => {
    const fixture = await crear();
    http.expectOne((r) => r.url === '/api/v1/restaurantes').flush([DTO_TERRAZA]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('La Terraza');
    expect(fixture.nativeElement.textContent).toContain('1 restaurante encontrado');
  });

  it('muestra estado vacío con acción de limpiar', async () => {
    const fixture = await crear();
    http.expectOne((r) => r.url === '/api/v1/restaurantes').flush([]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('No encontramos restaurantes con esos filtros.');
  });

  it('al marcar una categoría la lleva a la URL y vuelve a consultar', async () => {
    const fixture = await crear();
    http.expectOne((r) => r.url === '/api/v1/restaurantes').flush([DTO_TERRAZA]);
    const router = TestBed.inject(Router);
    fixture.componentInstance.alternarCategoria('Italiana', true);
    await fixture.whenStable();
    expect(router.url).toContain('categoria=Italiana');
    const req = http.expectOne((r) => r.url === '/api/v1/restaurantes');
    expect(req.request.params.getAll('categoria')).toEqual(['Italiana']);
    req.flush([DTO_TERRAZA]);
  });
});
