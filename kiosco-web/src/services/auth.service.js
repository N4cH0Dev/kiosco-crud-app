import { request } from './api';

export const login = (email, password) =>
  request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  });

export const registro = (email, password) =>
  request('/auth/registro', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  });
