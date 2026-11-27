import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Estructura compartida para las vistas privadas del kiosco.
 * Renderiza la barra superior y el contenido de cada ruta hija mediante <Outlet />.
 */
export const Layout = () => {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="layout">
      <header className="layout-header">
        <div className="layout-header-inner">
          <div className="brand">
            <span className="brand-icon" aria-hidden="true">K</span>
            <div>
              <h1 className="brand-title">Kiosco Central</h1>
              <p className="brand-subtitle">Gestión de inventario y stock</p>
            </div>
          </div>

          <div className="user-menu">
            <span className="user-email">{usuario?.email}</span>
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
              Cerrar Sesión
            </button>
          </div>
        </div>
      </header>

      <main className="layout-main">
        <Outlet />
      </main>
    </div>
  );
};
