import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import * as productosService from '../services/productos.service';
import * as ventasService from '../services/ventas.service';

const formatearPrecio = (precio) =>
  new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS'
  }).format(Number(precio));

const formatearFecha = (fechaIso) =>
  new Date(fechaIso).toLocaleString('es-AR', {
    dateStyle: 'short',
    timeStyle: 'short'
  });

/**
 * Punto de Venta / Caja del Kiosco.
 * Permite buscar productos con stock, armar un carrito interactivo y emitir una factura
 * con descuento automático de stock mediante transacción SQL en el backend.
 */
export const Ventas = () => {
  const { logout } = useAuth();

  const [productos, setProductos] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [carrito, setCarrito] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState('');
  const [facturaEmitida, setFacturaEmitida] = useState(null);

  const cargarProductos = useCallback(async () => {
    try {
      setCargando(true);
      setError('');
      const data = await productosService.listar();
      setProductos(data);
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        logout();
        return;
      }
      setError(err.message || 'No se pudieron cargar los productos disponibles.');
    } finally {
      setCargando(false);
    }
  }, [logout]);

  useEffect(() => {
    cargarProductos();
  }, [cargarProductos]);

  const agregarAlCarrito = (producto) => {
    setError('');
    setFacturaEmitida(null);

    if (producto.stock <= 0) {
      setError(`"${producto.nombre}" no tiene stock disponible.`);
      return;
    }

    setCarrito((prev) => {
      const existente = prev.find((item) => item.producto_id === producto.id);
      if (existente) {
        if (existente.cantidad >= producto.stock) {
          setError(`Alcanzaste el stock máximo disponible de "${producto.nombre}" (${producto.stock} u.).`);
          return prev;
        }
        return prev.map((item) =>
          item.producto_id === producto.id
            ? { ...item, cantidad: item.cantidad + 1 }
            : item
        );
      }

      return [
        ...prev,
        {
          producto_id: producto.id,
          nombre: producto.nombre,
          precio: Number(producto.precio),
          stockDisponible: producto.stock,
          cantidad: 1
        }
      ];
    });
  };

  const actualizarCantidad = (productoId, nuevaCantidad) => {
    setError('');

    if (nuevaCantidad <= 0) {
      quitarDelCarrito(productoId);
      return;
    }

    setCarrito((prev) =>
      prev.map((item) => {
        if (item.producto_id !== productoId) return item;
        const cantidadFinal = Math.min(nuevaCantidad, item.stockDisponible);
        if (nuevaCantidad > item.stockDisponible) {
          setError(
            `Solo hay ${item.stockDisponible} unidad(es) disponibles de "${item.nombre}".`
          );
        }
        return { ...item, cantidad: cantidadFinal };
      })
    );
  };

  const quitarDelCarrito = (productoId) => {
    setCarrito((prev) => prev.filter((item) => item.producto_id !== productoId));
  };

  const totalCarrito = carrito.reduce(
    (acc, item) => acc + item.precio * item.cantidad,
    0
  );

  const handleConfirmarVenta = async () => {
    if (carrito.length === 0) return;

    try {
      setProcesando(true);
      setError('');

      const items = carrito.map((item) => ({
        producto_id: item.producto_id,
        cantidad: item.cantidad
      }));

      const factura = await ventasService.registrarVenta(items);
      setFacturaEmitida(factura);
      setCarrito([]);

      // Refrescamos el catálogo para mostrar los stocks actualizados tras la venta
      await cargarProductos();
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        logout();
        return;
      }
      setError(err.message || 'No se pudo procesar la venta.');
    } finally {
      setProcesando(false);
    }
  };

  const productosFiltrados = productos.filter((p) =>
    p.nombre.toLowerCase().includes(busqueda.trim().toLowerCase())
  );

  return (
    <section>
      <div className="page-header">
        <div>
          <h2>Punto de Venta / Caja</h2>
          <p>Seleccioná productos, armá el pedido del cliente y emití la factura.</p>
        </div>

        <Link to="/historial-ventas" className="btn btn-secondary">
          Ver Histórico de Ventas
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {facturaEmitida && (
        <div className="ticket-card" role="status">
          <div className="ticket-header">
            <div>
              <span className="ticket-badge">Venta confirmada</span>
              <h3>Factura #{facturaEmitida.id}</h3>
              <p className="ticket-date">{formatearFecha(facturaEmitida.fecha)}</p>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setFacturaEmitida(null)}
            >
              Cerrar Ticket
            </button>
          </div>

          <div className="table-wrapper">
            <table className="products-table ticket-table">
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Cant.</th>
                  <th>P. Unitario</th>
                  <th className="text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {facturaEmitida.items.map((item) => (
                  <tr key={item.producto_id}>
                    <td className="product-name">{item.producto_nombre}</td>
                    <td>{item.cantidad}</td>
                    <td>{formatearPrecio(item.precio_unitario)}</td>
                    <td className="text-right product-price">{formatearPrecio(item.subtotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="ticket-total">
            <span>Total Facturado:</span>
            <strong>{formatearPrecio(facturaEmitida.total)}</strong>
          </div>
        </div>
      )}

      <div className="pos-grid">
        {/* Columna izquierda: Catálogo de productos */}
        <div className="card pos-catalog">
          <div className="pos-panel-header">
            <h3>Productos Disponibles</h3>
            <input
              type="search"
              className="form-control"
              placeholder="Buscar por nombre..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>

          {cargando ? (
            <div className="empty-state">
              <p>Cargando productos...</p>
            </div>
          ) : productosFiltrados.length === 0 ? (
            <div className="empty-state">
              <h3>No hay productos para vender</h3>
              <p>Agregá productos con stock en la sección Productos.</p>
            </div>
          ) : (
            <div className="pos-products-list">
              {productosFiltrados.map((producto) => {
                const enCarrito = carrito.find((i) => i.producto_id === producto.id);
                const stockRestante = producto.stock - (enCarrito ? enCarrito.cantidad : 0);
                const sinStock = producto.stock === 0 || stockRestante <= 0;

                return (
                  <div key={producto.id} className="pos-product-item">
                    <div className="pos-product-info">
                      <span className="product-name">{producto.nombre}</span>
                      <div className="pos-product-meta">
                        <span className="badge badge-categoria">{producto.categoria_nombre}</span>
                        <span className="pos-stock-label">
                          Stock: {producto.stock} u.
                          {enCarrito ? ` (${stockRestante} disp.)` : ''}
                        </span>
                      </div>
                    </div>

                    <div className="pos-product-actions">
                      <span className="product-price">{formatearPrecio(producto.precio)}</span>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={sinStock}
                        onClick={() => agregarAlCarrito(producto)}
                      >
                        {producto.stock === 0 ? 'Sin stock' : '+ Agregar'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Columna derecha: Carrito y Confirmación */}
        <div className="card pos-cart">
          <div className="pos-panel-header">
            <h3>Carrito de Venta</h3>
            {carrito.length > 0 && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setCarrito([])}
                disabled={procesando}
              >
                Vaciar
              </button>
            )}
          </div>

          {carrito.length === 0 ? (
            <div className="empty-state">
              <p>El carrito está vacío. Agregá productos desde el listado.</p>
            </div>
          ) : (
            <>
              <div className="pos-cart-items">
                {carrito.map((item) => (
                  <div key={item.producto_id} className="pos-cart-row">
                    <div className="pos-cart-info">
                      <span className="product-name">{item.nombre}</span>
                      <span className="pos-unit-price">
                        {formatearPrecio(item.precio)} c/u
                      </span>
                    </div>

                    <div className="pos-qty-controls">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        aria-label={`Restar ${item.nombre}`}
                        onClick={() => actualizarCantidad(item.producto_id, item.cantidad - 1)}
                        disabled={procesando}
                      >
                        -
                      </button>
                      <input
                        type="number"
                        min="1"
                        max={item.stockDisponible}
                        className="form-control pos-qty-input"
                        value={item.cantidad}
                        onChange={(e) =>
                          actualizarCantidad(item.producto_id, Number(e.target.value) || 1)
                        }
                        disabled={procesando}
                      />
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        aria-label={`Sumar ${item.nombre}`}
                        onClick={() => actualizarCantidad(item.producto_id, item.cantidad + 1)}
                        disabled={procesando || item.cantidad >= item.stockDisponible}
                      >
                        +
                      </button>
                    </div>

                    <div className="pos-cart-subtotal">
                      <span className="product-price">
                        {formatearPrecio(item.precio * item.cantidad)}
                      </span>
                      <button
                        type="button"
                        className="btn btn-danger-outline btn-sm"
                        onClick={() => quitarDelCarrito(item.producto_id)}
                        disabled={procesando}
                      >
                        Quitar
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pos-cart-footer">
                <div className="pos-total-row">
                  <span>Total a cobrar</span>
                  <strong>{formatearPrecio(totalCarrito)}</strong>
                </div>

                <button
                  type="button"
                  className="btn btn-primary btn-full"
                  onClick={handleConfirmarVenta}
                  disabled={procesando}
                >
                  {procesando ? 'Emitiendo Factura...' : 'Confirmar Venta / Emitir Factura'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
};
