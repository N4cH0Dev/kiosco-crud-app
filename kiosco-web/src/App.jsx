import { Navigate, Route, Routes } from 'react-router-dom';
import { RutaProtegida } from './components/RutaProtegida';
import { Layout } from './components/Layout';
import { Login } from './pages/Login';
import { Registro } from './pages/Registro';
import { Productos } from './pages/Productos';
import { Categorias } from './pages/Categorias';
import { Ventas } from './pages/Ventas';
import { HistorialVentas } from './pages/HistorialVentas';

export const App = () => {
  return (
    <Routes>
      {/* Rutas públicas */}
      <Route path="/login" element={<Login />} />
      <Route path="/registro" element={<Registro />} />

      {/* Rutas protegidas con Layout compartido */}
      <Route element={<RutaProtegida />}>
        <Route element={<Layout />}>
          <Route path="/productos" element={<Productos />} />
          <Route path="/categorias" element={<Categorias />} />
          <Route path="/ventas" element={<Ventas />} />
          <Route path="/historial-ventas" element={<HistorialVentas />} />
        </Route>
      </Route>

      {/* Redirección por defecto */}
      <Route path="/" element={<Navigate to="/productos" replace />} />
      <Route path="*" element={<Navigate to="/productos" replace />} />
    </Routes>
  );
};

export default App;
