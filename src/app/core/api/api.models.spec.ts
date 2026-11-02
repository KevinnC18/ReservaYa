import { RestauranteDto, toRestauranteData } from './api.models';

export const DTO_TERRAZA: RestauranteDto = {
  id: 1,
  slug: 'la-terraza',
  nombre: 'La Terraza',
  descripcion: 'Pasta artesanal',
  ubicacion: 'El Poblado, Medellín',
  imagen_url: 'https://example.com/a.jpg',
  imagen_comida_url: 'https://example.com/b.jpg',
  rating: 4.8,
  precio_nivel: 2,
  categoria: 'Italiana',
  horario_resumen: 'Lun-Vie 12:00-23:00',
  telefono: '+57 604 234 5678',
  pagina: 'laterraza.com.co',
  popular: true,
};

describe('toRestauranteData', () => {
  it('mapea el DTO de la API al contrato de vista', () => {
    expect(toRestauranteData(DTO_TERRAZA)).toEqual({
      id: 1,
      slug: 'la-terraza',
      name: 'La Terraza',
      description: 'Pasta artesanal',
      location: 'El Poblado, Medellín',
      image: 'https://example.com/a.jpg',
      imageFood: 'https://example.com/b.jpg',
      rating: 4.8,
      value: '$$',
      category: 'Italiana',
      schedule: 'Lun-Vie 12:00-23:00',
      phone: '+57 604 234 5678',
      page: 'laterraza.com.co',
      popular: true,
    });
  });
});
