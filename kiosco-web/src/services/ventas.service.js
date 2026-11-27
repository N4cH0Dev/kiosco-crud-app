import { request } from './api';

export const registrarVenta = (items) =>
  request('/ventas', {
    method: 'POST',
    body: JSON.stringify({ items })
  });

export const listarVentas = () => request('/ventas');

export const obtenerDetalleVenta = (id) => request(`/ventas/${id}`);
