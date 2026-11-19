import { environment } from '../../environments/environment';

export const API_URL = environment.apiUrl;

export function errorMessage(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'error' in error) {
    const body = (error as { error?: unknown }).error;
    if (typeof body === 'string' && body.trim()) return body;
    if (typeof body === 'object' && body !== null) {
      const value = body as { message?: unknown; details?: Record<string, string> };
      if (value.details) {
        const first = Object.values(value.details)[0];
        if (first) return first;
      }
      if (typeof value.message === 'string') return value.message;
    }
  }
  if (typeof error === 'object' && error !== null && 'status' in error) {
    const status = (error as { status?: number }).status;
    if (status === 0) return 'No hay conexión con el servidor. Verifica que el backend esté iniciado.';
    if (status === 403) return 'No tienes permiso para realizar esta operación.';
    if (status === 404) return 'No se encontró el recurso solicitado.';
    if (status === 409) return 'La operación entra en conflicto con los datos existentes.';
    if (status === 500) return 'Ocurrió un error interno en el servidor.';
  }
  return 'No se pudo completar la operación. Inténtalo nuevamente.';
}
