const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

/**
 * Cliente HTTP centralizado basado en fetch.
 * - Adjunta automáticamente el encabezado Authorization: Bearer <token> si existe.
 * - Serializa el cuerpo JSON cuando se envía body.
 * - Verifica res.ok y transforma los errores de la API en excepciones legibles.
 */
export const request = async (endpoint, options = {}) => {
  const token = localStorage.getItem('kiosco_token');

  const headers = {
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers
  };

  let response;
  try {
    response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers
    });
  } catch {
    throw new Error('No se pudo conectar con el servidor. Verificá que la API esté en ejecución.');
  }

  // Las respuestas 204 No Content (por ejemplo, al eliminar) no tienen cuerpo JSON
  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    const mensaje = data?.error || `Error en la solicitud (HTTP ${response.status})`;
    const error = new Error(mensaje);
    error.status = response.status;
    throw error;
  }

  return data;
};
