import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import * as productosService from '../services/productos.service';
import * as categoriasService from '../services/categorias.service';
import { FormularioProducto } from '../components/FormularioProducto';

const formatearPrecio = (precio) =>
  new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS'
  }).format(Number(precio));

const obtenerClaseStock = (stock) => {
  if (stock === 0) return 'stock-cero';
  if (stock < 5) return 'stock-bajo';
  return 'stock-ok';
};

export const Productos = () => {
  const { logout } = useAuth();

  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [categoriaFiltro, setCategoriaFiltro] = useState('todas');

  const [modalAbierto, setModalAbierto] = useState(false);
  const [productoEditar, setProductoEditar] = useState(null);

  const cargarDatos = useCallback(async () => {
    try {
      setCargando(true);
      setError('');
      const [listaProductos, listaCategorias] = await Promise.all([
        productosService.listar(),
        categoriasService.listar()
      ]);
      setProductos(listaProductos);
      setCategorias(listaCategorias);
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        logout();
        return;
      }
      setError(err.message || 'Error al cargar el inventario.');
    } finally {
      setCargando(false);
    }
  }, [logout]);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  const abrirModalNuevo = () => {
    setProductoEditar(null);
    setModalAbierto(true);
  };

  const abrirModalEditar = (producto) => {
    setProductoEditar(producto);
    setModalAbierto(true);
  };

  const cerrarModal = () => {
    setModalAbierto(false);
    setProductoEditar(null);
  };

  const handleGuardarProducto = async (datosProducto) => {
    if (productoEditar) {
      const actualizado = await productosService.actualizar(productoEditar.id, datosProducto);
      setProductos((prev) => prev.map((p) => (p.id === actualizado.id ? actualizado : p)));
    } else {
      const creado = await productosService.crear(datosProducto);
      setProductos((prev) => [creado, ...prev]);
    }
    cerrarModal();
  };

  const handleEliminar = async (producto) => {
    const confirmado = window.confirm(
      `¿Seguro que querés eliminar "${producto.nombre}" del inventario?`
    );
    if (!confirmado) return;

    try {
      setError('');
      await productosService.eliminar(producto.id);
      setProductos((prev) => prev.filter((p) => p.id !== producto.id));
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        logout();
        return;
      }
      setError(err.message || 'No se pudo eliminar el producto.');
    }
  };

  const productosFiltrados = productos.filter((p) => {
    const coincideNombre = p.nombre.toLowerCase().includes(busqueda.trim().toLowerCase());
    const coincideCategoria =
      categoriaFiltro === 'todas' || String(p.categoria_id) === categoriaFiltro;
    return coincideNombre && coincideCategoria;
  });

  const totalProductos = productos.length;
  const productosStockBajo = productos.filter((p) => p.stock < 5);
  const valorInventario = productos.reduce(
    (acc, p) => acc + Number(p.precio) * Number(p.stock),
    0
  );

  return (
    <section>
      <div className="page-header">
        <div>
          <h2>Inventario de Productos</h2>
          <p>Administrá tus productos asociados a categorías dinámicas y controlá el stock.</p>
        </div>

        <button type="button" className="btn btn-primary" onClick={abrirModalNuevo}>
          + Nuevo Producto
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Productos cargados</span>
          <span className="stat-value">{totalProductos}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Stock crítico (&lt; 5 u.)</span>
          <span className={`stat-value ${productosStockBajo.length > 0 ? 'stat-value-warning' : ''}`}>
            {productosStockBajo.length}
          </span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Valor total en stock</span>
          <span className="stat-value">{formatearPrecio(valorInventario)}</span>
        </div>
      </div>

      {productosStockBajo.length > 0 && (
        <div className="alert alert-warning" role="status">
          <strong>Alerta de stock bajo:</strong> tenés {productosStockBajo.length} producto(s) con
          menos de 5 unidades ({productosStockBajo.map((p) => p.nombre).join(', ')}).
        </div>
      )}

      {!cargando && categorias.length === 0 && (
        <div className="alert alert-warning">
          Aún no creaste categorías. <Link to="/categorias">Ir a Categorías</Link> para crear la
          primera antes de agregar productos.
        </div>
      )}

      {error && <div className="alert alert-error">{error}</div>}

      <div className="toolbar">
        <input
          type="search"
          className="form-control toolbar-search"
          placeholder="Buscar producto por nombre..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />

        <select
          className="form-control toolbar-filter"
          aria-label="Filtrar por categoría"
          value={categoriaFiltro}
          onChange={(e) => setCategoriaFiltro(e.target.value)}
        >
          <option value="todas">Todas las categorías</option>
          {categorias.map((cat) => (
            <option key={cat.id} value={String(cat.id)}>
              {cat.nombre}
            </option>
          ))}
        </select>
      </div>

      <div className="card">
        {cargando ? (
          <div className="empty-state">
            <p>Cargando inventario...</p>
          </div>
        ) : productosFiltrados.length === 0 ? (
          <div className="empty-state">
            <h3>No hay productos para mostrar</h3>
            <p>
              {productos.length === 0
                ? 'Empezá agregando tu primer producto al inventario del kiosco.'
                : 'Probá cambiando el texto de búsqueda o la categoría seleccionada.'}
            </p>
            {productos.length === 0 && categorias.length > 0 && (
              <button type="button" className="btn btn-primary" onClick={abrirModalNuevo}>
                + Nuevo Producto
              </button>
            )}
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="products-table">
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Categoría</th>
                  <th>Precio</th>
                  <th>Stock</th>
                  <th className="text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {productosFiltrados.map((producto) => (
                  <tr key={producto.id}>
                    <td className="product-name">{producto.nombre}</td>
                    <td>
                      <span className="badge badge-categoria">{producto.categoria_nombre}</span>
                    </td>
                    <td className="product-price">{formatearPrecio(producto.precio)}</td>
                    <td>
                      <span className={`stock-pill ${obtenerClaseStock(producto.stock)}`}>
                        {producto.stock === 0
                          ? 'Sin stock'
                          : producto.stock < 5
                            ? `${producto.stock} u. (Bajo)`
                            : `${producto.stock} u.`}
                      </span>
                    </td>
                    <td>
                      <div className="actions-cell">
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => abrirModalEditar(producto)}
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger-outline btn-sm"
                          onClick={() => handleEliminar(producto)}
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
        <FormularioProducto
          productoEditar={productoEditar}
          categorias={categorias}
          onGuardar={handleGuardarProducto}
          onCancelar={cerrarModal}
        />
      )}
    </section>
  );
};
