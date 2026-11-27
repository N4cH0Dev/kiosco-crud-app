import mysql from 'mysql2/promise';

/**
 * Pool de conexiones a MySQL usando mysql2/promise.
 * Permite reutilizar conexiones abiertas en lugar de abrir y cerrar
 * una conexión nueva por cada petición HTTP.
 */
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'kiosco_db',
  port: Number(process.env.DB_PORT) || 3306,
  waitForConnections: true,
  connectionLimit: 10
});

/**
 * Verifica que la base de datos esté accesible antes de iniciar el servidor.
 */
export const probarConexion = async () => {
  await pool.query('SELECT 1');
  console.log('Conexión a MySQL establecida correctamente.');
};

export default pool;
