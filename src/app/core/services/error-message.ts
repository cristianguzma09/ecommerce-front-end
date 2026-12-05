import { HttpErrorResponse } from '@angular/common/http';
import { ApiError } from '../models';

/** Convierte un error HTTP del backend ({status,message,errors}) en un texto legible. */
export function errorMessage(error: unknown, fallback = 'Ocurrió un error inesperado'): string {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) {
      return 'No hay conexión con el servidor';
    }
    const body = error.error as Partial<ApiError> | null;
    if (body && typeof body === 'object') {
      if (body.errors && Object.keys(body.errors).length > 0) {
        return Object.entries(body.errors)
          .map(([field, msg]) => `${field}: ${msg}`)
          .join(', ');
      }
      if (body.message) {
        return body.message;
      }
    }
  }
  return fallback;
}
