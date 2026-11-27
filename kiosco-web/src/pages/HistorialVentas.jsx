import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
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
 * Vista de Histórico de Ventas (Facturas emitidas).
 * Permite inspeccionar el detalle completo de ítems de cada factura en un modal.
 */
export const HistorialVentas = () => {
  const { logout } = useAuth();

  const [facturas, setFacturas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const [detalleSeleccionado, setDetalleSeleccionado] = useState(null);
  const [cargandoDetalle, setCargandoDetalle] = useState(false);

  const cargarFacturas = useCallback(async () => {
    try {
      setCargando(true);
      setError('');
      const data = await ventasService.listarVentas();
      setFacturas(data);
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        logout();
        return;
      }
      setError(err.message || 'Error al cargar el historial de ventas.');
    } finally {
      setCargando(false);
    }
  }, [logout]);

  useEffect(() => {
    cargarFacturas();
  }, [cargarFacturas]);

  const abrirDetalle = async (facturaId) => {
    try {
      setCargandoDetalle(true);
      setError('');
      const detalle = await ventasService.obtenerDetalleVenta(facturaId);
      setDetalleSeleccionado(detalle);
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        logout();
        return;
      }
      setError(err.message || 'No se pudo obtener el detalle de la factura.');
    } finally {
      setCargandoDetalle(false);
    }
  };

  const totalRecaudado = facturas.reduce((acc, f) => acc + Number(f.total), 0);

  return (
    <section>
      <div className="page-header">
        <div>
          <h2>Histórico de Ventas</h2>
          <p>Consultá todas las facturas emitidas y el desglose de productos vendidos.</p>
        </div>

        <Link to="/ventas" className="btn btn-primary">
          + Nueva Venta
        </Link>
      </div>

      <div className="stats-grid stats-grid-2">
        <div className="stat-card">
          <span className="stat-label">Facturas emitidas</span>
          <span className="stat-value">{facturas.length}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Total facturado</span>
          <span className="stat-value">{formatearPrecio(totalRecaudado)}</span>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        {cargando ? (
          <div className="empty-state">
            <p>Cargando facturas...</p>
          </div>
        ) : facturas.length === 0 ? (
          <div className="empty-state">
            <h3>Todavía no registraste ventas</h3>
            <p>Cuando confirmes una venta en la caja, la factura aparecerá listada acá.</p>
            <Link to="/ventas" className="btn btn-primary">
              Ir al Punto de Venta
            </Link>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="products-table">
              <thead>
                <tr>
                  <th>Factura</th>
                  <th>Fecha y hora</th>
                  <th>Ítems</th>
                  <th>Unidades</th>
                  <th>Total</th>
                  <th className="text-right">Detalle</th>
                </tr>
              </thead>
              <tbody>
                {facturas.map((factura) => (
                  <tr key={factura.id}>
                    <td className="product-name">#{factura.id}</td>
                    <td>{formatearFecha(factura.fecha)}</td>
                    <td>{factura.cantidad_items}</td>
                    <td>{factura.unidades_vendidas} u.</td>
                    <td className="product-price">{formatearPrecio(factura.total)}</td>
                    <td className="text-right">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => abrirDetalle(factura.id)}
                        disabled={cargandoDetalle}
                      >
                        Ver Detalle
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {detalleSeleccionado && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-factura-titulo"
        >
          <div className="modal-dialog modal-dialog-lg">
            <div className="modal-header">
              <div>
                <h3 id="modal-factura-titulo">Factura #{detalleSeleccionado.id}</h3>
                <p className="ticket-date">{formatearFecha(detalleSeleccionado.fecha)}</p>
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={() => setDetalleSeleccionado(null)}
                aria-label="Cerrar detalle"
              >
                &times;
              </button>
            </div>

            <div className="modal-body">
              <div className="table-wrapper">
                <table className="products-table">
                  <thead>
                    <tr>
                      <th>Producto</th>
                      <th>Cant.</th>
                      <th>P. Unitario</th>
                      <th className="text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {detalleSeleccionado.items.map((item) => (
                      <tr key={item.id}>
                        <td className="product-name">{item.producto_nombre}</td>
                        <td>{item.cantidad}</td>
                        <td>{formatearPrecio(item.precio_unitario)}</td>
                        <td className="text-right product-price">
                          {formatearPrecio(item.subtotal)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="ticket-total">
                <span>Total de la Factura:</span>
                <strong>{formatearPrecio(detalleSeleccionado.total)}</strong>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
