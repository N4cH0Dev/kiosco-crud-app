import { request } from './api';

export const listar = () => request('/productos');

export const obtenerPorId = (id) => request(`/productos/${id}`);

export const crear = (producto) =>
  request('/productos', {
    method: 'POST',
    body: JSON.stringify(producto)
  });

export const actualizar = (id, producto) =>
  request(`/productos/${id}`, {
    method: 'PUT',
    body: JSON.stringify(producto)
  });

export const eliminar = (id) =>
  request(`/productos/${id}`, {
    method: 'DELETE'
  });
