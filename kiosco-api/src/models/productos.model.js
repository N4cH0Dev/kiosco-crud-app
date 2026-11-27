import pool from '../config/db.js';

/**
 * Capa de acceso a datos (Model) para la tabla productos.
 * Cada operación está acotada por usuario_id para garantizar aislamiento de datos.
 */
export const listarPorUsuario = async (usuarioId) => {
  const [filas] = await pool.query(
    `SELECT id, nombre, categoria, precio, stock, usuario_id, creado_en
     FROM productos
     WHERE usuario_id = ?
     ORDER BY creado_en DESC, id DESC`,
    [usuarioId]
  );
  return filas;
};

export const obtenerPorId = async (id, usuarioId) => {
  const [filas] = await pool.query(
    `SELECT id, nombre, categoria, precio, stock, usuario_id, creado_en
     FROM productos
     WHERE id = ? AND usuario_id = ?`,
    [id, usuarioId]
  );
  return filas[0] || null;
};

export const crear = async ({ nombre, categoria, precio, stock, usuarioId }) => {
  const [resultado] = await pool.query(
    `INSERT INTO productos (nombre, categoria, precio, stock, usuario_id)
     VALUES (?, ?, ?, ?, ?)`,
    [nombre, categoria, precio, stock, usuarioId]
  );

  return obtenerPorId(resultado.insertId, usuarioId);
};

export const actualizar = async (id, usuarioId, { nombre, categoria, precio, stock }) => {
  const [resultado] = await pool.query(
    `UPDATE productos
     SET nombre = ?, categoria = ?, precio = ?, stock = ?
     WHERE id = ? AND usuario_id = ?`,
    [nombre, categoria, precio, stock, id, usuarioId]
  );

  if (resultado.affectedRows === 0) {
    return null;
  }

  return obtenerPorId(id, usuarioId);
};

export const eliminar = async (id, usuarioId) => {
  const [resultado] = await pool.query(
    'DELETE FROM productos WHERE id = ? AND usuario_id = ?',
    [id, usuarioId]
  );
  return resultado.affectedRows > 0;
};
