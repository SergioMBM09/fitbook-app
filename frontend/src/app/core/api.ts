export const API_URL = 'http://localhost:8080/api';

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
  return 'No se pudo completar la operación. Inténtalo nuevamente.';
}
