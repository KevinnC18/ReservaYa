import { RestaurantesData } from '../../data/restaurantes.interface';

export interface RestauranteDto {
  id: number;
  slug: string;
  nombre: string;
  descripcion: string;
  ubicacion: string;
  imagen_url: string;
  imagen_comida_url: string;
  rating: number;
  precio_nivel: number;
  categoria: string;
  horario_resumen: string;
  telefono: string;
  pagina: string;
  popular: boolean;
}

export function toRestauranteData(dto: RestauranteDto): RestaurantesData {
  return {
    id: dto.id,
    slug: dto.slug,
    name: dto.nombre,
    description: dto.descripcion,
    location: dto.ubicacion,
    image: dto.imagen_url,
    imageFood: dto.imagen_comida_url,
    rating: dto.rating,
    value: '$'.repeat(dto.precio_nivel),
    category: dto.categoria,
    schedule: dto.horario_resumen,
    phone: dto.telefono,
    page: dto.pagina,
    popular: dto.popular,
  };
}
