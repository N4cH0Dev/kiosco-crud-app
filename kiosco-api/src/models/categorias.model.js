import pool from '../config/db.js';

/**
 * Capa de acceso a datos (Model) para la tabla categorias.
 * Cada categoría pertenece a un usuario específico.
 */
export const listarPorUsuario = async (usuarioId) => {
  const [filas] = await pool.query(
    `SELECT c.id, c.nombre, c.usuario_id, c.creado_en, COUNT(p.id) AS cantidad_productos
     FROM categorias c
     LEFT JOIN productos p ON p.categoria_id = c.id
     WHERE c.usuario_id = ?
     GROUP BY c.id
     ORDER BY c.nombre ASC`,
    [usuarioId]
  );
  return filas;
};

export const obtenerPorId = async (id, usuarioId) => {
  const [filas] = await pool.query(
    `SELECT id, nombre, usuario_id, creado_en
     FROM categorias
     WHERE id = ? AND usuario_id = ?`,
    [id, usuarioId]
  );
  return filas[0] || null;
};

export const crear = async ({ nombre, usuarioId }) => {
  const [resultado] = await pool.query(
    'INSERT INTO categorias (nombre, usuario_id) VALUES (?, ?)',
    [nombre, usuarioId]
  );
  return obtenerPorId(resultado.insertId, usuarioId);
};

export const actualizar = async (id, usuarioId, { nombre }) => {
  const [resultado] = await pool.query(
    `UPDATE categorias
     SET nombre = ?
     WHERE id = ? AND usuario_id = ?`,
    [nombre, id, usuarioId]
  );

  if (resultado.affectedRows === 0) {
    return null;
  }

  return obtenerPorId(id, usuarioId);
};

export const eliminar = async (id, usuarioId) => {
  const [resultado] = await pool.query(
    'DELETE FROM categorias WHERE id = ? AND usuario_id = ?',
    [id, usuarioId]
  );
  return resultado.affectedRows > 0;
};
