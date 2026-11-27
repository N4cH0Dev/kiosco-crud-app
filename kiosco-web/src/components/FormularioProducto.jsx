import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

/**
 * Formulario modal reutilizable para crear y editar productos.
 * El selector de categorías se alimenta dinámicamente desde la base de datos.
 */
export const FormularioProducto = ({
  productoEditar,
  categorias,
  onGuardar,
  onCancelar
}) => {
  const [form, setForm] = useState({
    nombre: '',
    categoria_id: '',
    precio: '',
    stock: '0'
  });
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const esEdicion = Boolean(productoEditar);

  useEffect(() => {
    if (productoEditar) {
      setForm({
        nombre: productoEditar.nombre,
        categoria_id: String(productoEditar.categoria_id),
        precio: String(productoEditar.precio),
        stock: String(productoEditar.stock)
      });
    } else {
      setForm({
        nombre: '',
        categoria_id: categorias.length > 0 ? String(categorias[0].id) : '',
        precio: '',
        stock: '0'
      });
    }
    setError('');
  }, [productoEditar, categorias]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const nombre = form.nombre.trim();
    const categoria_id = Number(form.categoria_id);
    const precio = Number(form.precio);
    const stock = Number(form.stock);

    if (!nombre) {
      setError('El nombre del producto es obligatorio.');
      return;
    }

    if (!categoria_id) {
      setError('Debés seleccionar una categoría.');
      return;
    }

    if (form.precio === '' || Number.isNaN(precio) || precio < 0) {
      setError('Ingresá un precio válido mayor o igual a 0.');
      return;
    }

    if (form.stock === '' || !Number.isInteger(stock) || stock < 0) {
      setError('El stock debe ser un número entero mayor o igual a 0.');
      return;
    }

    try {
      setEnviando(true);
      await onGuardar({
        nombre,
        categoria_id,
        precio,
        stock
      });
    } catch (err) {
      setError(err.message || 'No se pudo guardar el producto.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="modal-titulo">
      <div className="modal-dialog">
        <div className="modal-header">
          <h3 id="modal-titulo">{esEdicion ? 'Editar Producto' : 'Nuevo Producto'}</h3>
          <button
            type="button"
            className="modal-close"
            onClick={onCancelar}
            aria-label="Cerrar formulario"
          >
            &times;
          </button>
        </div>

        <div className="modal-body">
          {categorias.length === 0 ? (
            <div className="alert alert-warning">
              No tenés categorías cargadas todavía.{' '}
              <Link to="/categorias" onClick={onCancelar}>
                Creá una categoría primero
              </Link>{' '}
              para poder asociar productos.
            </div>
          ) : (
            <>
              {error && <div className="alert alert-error">{error}</div>}

              <form className="form" onSubmit={handleSubmit} noValidate>
                <div className="form-group">
                  <label htmlFor="nombre">Nombre del producto</label>
                  <input
                    id="nombre"
                    name="nombre"
                    type="text"
                    className="form-control"
                    placeholder="Ej: Alfajor Triple Chocolate"
                    maxLength={200}
                    value={form.nombre}
                    onChange={handleChange}
                    autoFocus
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="categoria_id">Categoría</label>
                  <select
                    id="categoria_id"
                    name="categoria_id"
                    className="form-control"
                    value={form.categoria_id}
                    onChange={handleChange}
                    required
                  >
                    <option value="" disabled>
                      Seleccioná una categoría...
                    </option>
                    {categorias.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.nombre}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="precio">Precio ($)</label>
                    <input
                      id="precio"
                      name="precio"
                      type="number"
                      step="0.01"
                      min="0"
                      className="form-control"
                      placeholder="0.00"
                      value={form.precio}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="stock">Stock (unidades)</label>
                    <input
                      id="stock"
                      name="stock"
                      type="number"
                      step="1"
                      min="0"
                      className="form-control"
                      placeholder="0"
                      value={form.stock}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="modal-actions">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={onCancelar}
                    disabled={enviando}
                  >
                    Cancelar
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={enviando}>
                    {enviando
                      ? 'Guardando...'
                      : esEdicion
                        ? 'Guardar Cambios'
                        : 'Crear Producto'}
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
