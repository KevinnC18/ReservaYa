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

// --- Reservas (HU02) ---------------------------------------------------------------

export interface ReservaCrearDto {
  fecha: string;
  hora: string;
  personas: number;
  nombre: string;
  telefono: string;
  correo: string;
  notas: string;
}

export interface ReservaCreadaDto {
  codigo: string;
  restaurante: string;
  slug: string;
  ubicacion: string;
  fecha: string;
  hora: string;
  personas: number;
  mesa: string;
  estado: string;
  nombre: string;
  correo: string;
}

export interface FranjaDto {
  hora: string;
  estado: 'libre' | 'agotada';
}

export interface DisponibilidadDto {
  fecha: string;
  personas: number;
  franjas: FranjaDto[];
  motivo: 'cerrado' | 'bloqueado' | 'grupo_grande' | 'sin_mesas' | null;
  mensaje: string | null;
}

// --- Sesión y panel del administrador (HU03, HU04, HU05) --------------------------

export interface LoginRespuestaDto {
  token: string;
  tipo: string;
  vence: string;
  usuario: string;
  restaurante: string;
  slug: string;
}

export type EstadoReservaPanel = 'Pendiente' | 'Confirmada' | 'Cancelada';

export interface ReservaPanelDto {
  id: number;
  codigo: string;
  cliente: string;
  telefono: string;
  correo: string;
  hora: string;
  personas: number;
  mesa: string;
  estado: EstadoReservaPanel;
  notas: string;
}

export interface ReservasDelDiaDto {
  fecha: string;
  resumen: {
    reservas_hoy: number;
    mesas_totales: number;
    mesas_disponibles: number;
    ocupacion: number;
    pendientes: number;
  };
  reservas: ReservaPanelDto[];
}

export interface EstadisticasDto {
  reservas_mes: number;
  ocupacion_promedio: number;
  calificacion: number;
  ocupacion_semanal: { dia: string; porcentaje: number }[];
  franjas: { hora: string; reservas: number }[];
}

export interface PerfilDto {
  nombre: string;
  categoria: string;
  descripcion: string;
  direccion: string;
  telefono: string;
  web: string;
  horario: string;
  capacidad: number;
  precio: string;
  imagen: string;
}
