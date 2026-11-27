import { useEffect, useState } from 'react';

/**
 * Formulario modal para crear y editar categorías dinámicas.
 */
export const FormularioCategoria = ({ categoriaEditar, onGuardar, onCancelar }) => {
  const [nombre, setNombre] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const esEdicion = Boolean(categoriaEditar);

  useEffect(() => {
    setNombre(categoriaEditar ? categoriaEditar.nombre : '');
    setError('');
  }, [categoriaEditar]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const nombreLimpio = nombre.trim();
    if (!nombreLimpio) {
      setError('El nombre de la categoría es obligatorio.');
      return;
    }

    try {
      setEnviando(true);
      await onGuardar({ nombre: nombreLimpio });
    } catch (err) {
      setError(err.message || 'No se pudo guardar la categoría.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="modal-cat-titulo">
      <div className="modal-dialog modal-dialog-sm">
        <div className="modal-header">
          <h3 id="modal-cat-titulo">{esEdicion ? 'Editar Categoría' : 'Nueva Categoría'}</h3>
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
          {error && <div className="alert alert-error">{error}</div>}

          <form className="form" onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="categoria-nombre">Nombre de la categoría</label>
              <input
                id="categoria-nombre"
                type="text"
                className="form-control"
                placeholder="Ej: Golosinas, Bebidas frías..."
                maxLength={100}
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                autoFocus
                required
              />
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
                    : 'Crear Categoría'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
