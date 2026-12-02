import { HttpErrorResponse } from '@angular/common/http';

const MENSAJES: Record<string, string> = {
  fuera_de_horario: 'El restaurante no atiende a esa hora. Elige otra franja.',
  sin_mesa_disponible: 'Ya no quedan mesas para esa hora y ese número de personas. Prueba otra franja.',
  fecha_fuera_de_rango: 'Esa fecha no está disponible. Elige una fecha futura dentro del rango permitido.',
  restaurante_no_encontrado: 'No encontramos el restaurante.',
  credenciales_invalidas: 'Usuario o contraseña incorrectos.',
  no_autenticado: 'Tu sesión venció. Vuelve a iniciar sesión.',
  reserva_no_encontrada: 'No encontramos esa reserva.',
  cambio_de_estado_invalido: 'Esa reserva ya no admite ese cambio de estado.',
};

/** Código de negocio que responde la API: {"detail": "<codigo>"}. */
export function codigoDeError(error: unknown): string | null {
  if (error instanceof HttpErrorResponse && typeof error.error?.detail === 'string') {
    return error.error.detail;
  }
  return null;
}

/** Texto para mostrar al usuario según el error de la API. */
export function mensajeDeError(
  error: unknown,
  porDefecto = 'No pudimos completar la acción. Inténtalo de nuevo.',
): string {
  const codigo = codigoDeError(error);
  if (codigo && MENSAJES[codigo]) return MENSAJES[codigo];
  if (error instanceof HttpErrorResponse && error.status === 422) {
    return 'Revisa los datos del formulario: alguno no tiene el formato esperado.';
  }
  if (error instanceof HttpErrorResponse && (error.status === 0 || error.status >= 500)) {
    return 'No pudimos comunicarnos con el servidor. Inténtalo en unos segundos.';
  }
  return porDefecto;
}
