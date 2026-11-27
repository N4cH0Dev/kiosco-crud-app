import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import * as categoriasService from '../services/categorias.service';
import { FormularioCategoria } from '../components/FormularioCategoria';

/**
 * Vista ABM completo de categorías dinámicas almacenadas en MySQL.
 */
export const Categorias = () => {
  const { logout } = useAuth();

  const [categorias, setCategorias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const [modalAbierto, setModalAbierto] = useState(false);
  const [categoriaEditar, setCategoriaEditar] = useState(null);

  const cargarCategorias = useCallback(async () => {
    try {
      setCargando(true);
      setError('');
      const data = await categoriasService.listar();
      setCategorias(data);
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        logout();
        return;
      }
      setError(err.message || 'Error al cargar las categorías.');
    } finally {
      setCargando(false);
    }
  }, [logout]);

  useEffect(() => {
    cargarCategorias();
  }, [cargarCategorias]);

  const abrirModalNueva = () => {
    setCategoriaEditar(null);
    setModalAbierto(true);
  };

  const abrirModalEditar = (categoria) => {
    setCategoriaEditar(categoria);
    setModalAbierto(true);
  };

  const cerrarModal = () => {
    setModalAbierto(false);
    setCategoriaEditar(null);
  };

  const handleGuardar = async (datos) => {
    if (categoriaEditar) {
      const actualizada = await categoriasService.actualizar(categoriaEditar.id, datos);
      setCategorias((prev) =>
        prev
          .map((c) => (c.id === actualizada.id ? { ...c, ...actualizada } : c))
          .sort((a, b) => a.nombre.localeCompare(b.nombre))
      );
    } else {
      const creada = await categoriasService.crear(datos);
      setCategorias((prev) =>
        [...prev, { ...creada, cantidad_productos: 0 }].sort((a, b) =>
          a.nombre.localeCompare(b.nombre)
        )
      );
    }
    cerrarModal();
  };

  const handleEliminar = async (categoria) => {
    const confirmado = window.confirm(
      `¿Seguro que querés eliminar la categoría "${categoria.nombre}"?`
    );
    if (!confirmado) return;

    try {
      setError('');
      await categoriasService.eliminar(categoria.id);
      setCategorias((prev) => prev.filter((c) => c.id !== categoria.id));
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        logout();
        return;
      }
      setError(err.message || 'No se pudo eliminar la categoría.');
    }
  };

  return (
    <section>
      <div className="page-header">
        <div>
          <h2>Categorías del Kiosco</h2>
          <p>Creá y administrá las categorías para organizar tus productos.</p>
        </div>

        <button type="button" className="btn btn-primary" onClick={abrirModalNueva}>
          + Nueva Categoría
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        {cargando ? (
          <div className="empty-state">
            <p>Cargando categorías...</p>
          </div>
        ) : categorias.length === 0 ? (
          <div className="empty-state">
            <h3>Todavía no hay categorías</h3>
            <p>Creá categorías como Golosinas, Bebidas o Galletitas para empezar a cargar productos.</p>
            <button type="button" className="btn btn-primary" onClick={abrirModalNueva}>
              + Nueva Categoría
            </button>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="products-table">
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Productos asociados</th>
                  <th className="text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {categorias.map((categoria) => (
                  <tr key={categoria.id}>
                    <td className="product-name">{categoria.nombre}</td>
                    <td>
                      <span className="badge badge-categoria">
                        {Number(categoria.cantidad_productos || 0)} producto(s)
                      </span>
                    </td>
                    <td>
                      <div className="actions-cell">
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => abrirModalEditar(categoria)}
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger-outline btn-sm"
                          onClick={() => handleEliminar(categoria)}
                        >
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalAbierto && (
        <FormularioCategoria
          categoriaEditar={categoriaEditar}
          onGuardar={handleGuardar}
          onCancelar={cerrarModal}
        />
      )}
    </section>
  );
};
