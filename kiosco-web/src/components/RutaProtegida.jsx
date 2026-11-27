import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Componente guardia de rutas privadas.
 * Si no existe usuario ni token activo, redirige automáticamente a /login.
 */
export const RutaProtegida = ({ children }) => {
  const { usuario, token } = useAuth();

  if (!usuario || !token) {
    return <Navigate to="/login" replace />;
  }

  return children || <Outlet />;
};
