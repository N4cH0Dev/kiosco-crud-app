import { createContext, useContext, useState } from 'react';
import * as authService from '../services/auth.service';

const AuthContext = createContext(null);

const STORAGE_TOKEN_KEY = 'kiosco_token';
const STORAGE_USER_KEY = 'kiosco_usuario';

const leerUsuarioGuardado = () => {
  try {
    const raw = localStorage.getItem(STORAGE_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    localStorage.removeItem(STORAGE_USER_KEY);
    return null;
  }
};

/**
 * Proveedor global de autenticación.
 * Mantiene sincronizados el estado de React y localStorage para persistir la sesión.
 */
export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem(STORAGE_TOKEN_KEY));
  const [usuario, setUsuario] = useState(leerUsuarioGuardado);

  const guardarSesion = (nuevoToken, nuevoUsuario) => {
    localStorage.setItem(STORAGE_TOKEN_KEY, nuevoToken);
    localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(nuevoUsuario));
    setToken(nuevoToken);
    setUsuario(nuevoUsuario);
  };

  const login = async (email, password) => {
    const data = await authService.login(email, password);
    guardarSesion(data.token, data.usuario);
    return data;
  };

  const registro = async (email, password) => {
    await authService.registro(email, password);
    // Inicia sesión automáticamente tras un registro exitoso
    return login(email, password);
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_TOKEN_KEY);
    localStorage.removeItem(STORAGE_USER_KEY);
    setToken(null);
    setUsuario(null);
  };

  return (
    <AuthContext.Provider value={{ usuario, token, login, registro, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const contexto = useContext(AuthContext);
  if (!contexto) {
    throw new Error('useAuth debe utilizarse dentro de un AuthProvider');
  }
  return contexto;
};
