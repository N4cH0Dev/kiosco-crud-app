import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Estructura compartida para las vistas privadas del kiosco.
 * Incluye barra de navegación entre Productos, Categorías, Caja e Histórico.
 */
export const Layout = () => {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const claseNav = ({ isActive }) => (isActive ? 'nav-link nav-link-active' : 'nav-link');

  return (
    <div className="layout">
      <header className="layout-header">
        <div className="layout-header-inner">
          <div className="brand">
            <span className="brand-icon" aria-hidden="true">K</span>
            <div>
              <h1 className="brand-title">Kiosco Central</h1>
              <p className="brand-subtitle">Inventario, categorías y punto de venta</p>
            </div>
          </div>

          <nav className="main-nav" aria-label="Navegación principal">
            <NavLink to="/productos" className={claseNav}>
              Productos
            </NavLink>
            <NavLink to="/categorias" className={claseNav}>
              Categorías
            </NavLink>
            <NavLink to="/ventas" className={claseNav}>
              Punto de Venta / Caja
            </NavLink>
            <NavLink to="/historial-ventas" className={claseNav}>
              Histórico de Ventas
            </NavLink>
          </nav>

          <div className="user-menu">
            <span className="user-email">{usuario?.email}</span>
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
              Salir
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
