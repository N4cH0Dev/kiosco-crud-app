import { request } from './api';

export const listar = () => request('/categorias');

export const crear = (categoria) =>
  request('/categorias', {
    method: 'POST',
    body: JSON.stringify(categoria)
  });

export const actualizar = (id, categoria) =>
  request(`/categorias/${id}`, {
    method: 'PUT',
    body: JSON.stringify(categoria)
  });

export const eliminar = (id) =>
  request(`/categorias/${id}`, {
    method: 'DELETE'
  });
