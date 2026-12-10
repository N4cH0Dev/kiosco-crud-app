import pool from '../config/db.js';

/**
 * Capa de acceso a datos (Model) para la tabla productos.
 * Incluye JOIN con categorias para devolver categoria_nombre junto a categoria_id.
 */
export const listarPorUsuario = async (usuarioId) => {
  const [filas] = await pool.query(
    `SELECT p.id, p.nombre, p.precio, p.stock, p.stock_minimo, p.categoria_id,
            c.nombre AS categoria_nombre, p.usuario_id, p.creado_en
     FROM productos p
     INNER JOIN categorias c ON p.categoria_id = c.id
     WHERE p.usuario_id = ?
     ORDER BY p.creado_en DESC, p.id DESC`,
    [usuarioId]
  );
  return filas;
};

export const listarAlertasPorUsuario = async (usuarioId) => {
  const [filas] = await pool.query(
    `SELECT p.id, p.nombre, p.precio, p.stock, p.stock_minimo, p.categoria_id,
            c.nombre AS categoria_nombre, p.usuario_id, p.creado_en,
            CASE WHEN p.stock = 0 THEN 'sin_stock' ELSE 'bajo' END AS nivel
     FROM productos p
     INNER JOIN categorias c ON p.categoria_id = c.id
     WHERE p.usuario_id = ? AND p.stock <= p.stock_minimo
     ORDER BY CASE WHEN p.stock = 0 THEN 0 ELSE 1 END ASC, p.stock ASC, p.nombre ASC`,
    [usuarioId]
  );
  return filas;
};

export const obtenerPorId = async (id, usuarioId) => {
  const [filas] = await pool.query(
    `SELECT p.id, p.nombre, p.precio, p.stock, p.stock_minimo, p.categoria_id,
            c.nombre AS categoria_nombre, p.usuario_id, p.creado_en
     FROM productos p
     INNER JOIN categorias c ON p.categoria_id = c.id
     WHERE p.id = ? AND p.usuario_id = ?`,
    [id, usuarioId]
  );
  return filas[0] || null;
};

export const crear = async ({ nombre, precio, stock, stockMinimo = 5, categoriaId, usuarioId }) => {
  const [resultado] = await pool.query(
    `INSERT INTO productos (nombre, precio, stock, stock_minimo, categoria_id, usuario_id)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [nombre, precio, stock, stockMinimo, categoriaId, usuarioId]
  );

  return obtenerPorId(resultado.insertId, usuarioId);
};

export const actualizar = async (
  id,
  usuarioId,
  { nombre, precio, stock, stockMinimo, categoriaId }
) => {
  const [resultado] = await pool.query(
    `UPDATE productos
     SET nombre = ?, precio = ?, stock = ?,
         stock_minimo = COALESCE(?, stock_minimo),
         categoria_id = ?
     WHERE id = ? AND usuario_id = ?`,
    [nombre, precio, stock, stockMinimo ?? null, categoriaId, id, usuarioId]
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
