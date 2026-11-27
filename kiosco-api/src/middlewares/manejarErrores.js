/**
 * Middleware para rutas inexistentes (404).
 * Debe montarse después de todos los enrutadores de la aplicación.
 */
export const rutaNoEncontrada = (req, res) =>
  res.status(404).json({ error: 'Ruta no encontrada' });

/**
 * Middleware centralizado de manejo de errores (500 por defecto).
 * Express lo reconoce como middleware de error por tener 4 parámetros.
 */
export const manejarErrores = (err, req, res, next) => {
  console.error('[Error API]:', err);
  return res
    .status(err.status || 500)
    .json({ error: err.message || 'Error interno del servidor' });
};
