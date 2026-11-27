import pool from '../config/db.js';

/**
 * Capa de acceso a datos (Model) para la tabla usuarios.
 * Todas las consultas usan placeholders '?' para prevenir SQL Injection.
 */
export const buscarPorEmail = async (email) => {
  const [filas] = await pool.query(
    'SELECT id, email, password_hash, creado_en FROM usuarios WHERE email = ?',
    [email]
  );
  return filas[0] || null;
};

export const crear = async ({ email, password_hash }) => {
  const [resultado] = await pool.query(
    'INSERT INTO usuarios (email, password_hash) VALUES (?, ?)',
    [email, password_hash]
  );
  return {
    id: resultado.insertId,
    email
  };
};
