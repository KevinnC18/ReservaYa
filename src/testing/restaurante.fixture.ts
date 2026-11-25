import { RestauranteDto } from '../app/core/api/api.models';

// Restaurante de ejemplo para las pruebas. Va en un archivo aparte (no en un .spec)
// porque importar un .spec desde otro hace que Vitest a veces no encuentre sus pruebas.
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
