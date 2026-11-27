import 'dotenv/config';
import app from './app.js';
import { probarConexion } from './config/db.js';

const PORT = process.env.PORT || 3000;

/**
 * Punto de entrada del servidor.
 * Verifica la conectividad con MySQL antes de comenzar a escuchar peticiones HTTP.
 */
const iniciarServidor = async () => {
  try {
    await probarConexion();
    app.listen(PORT, () => {
      console.log(`Servidor kiosco-api escuchando en http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('No se pudo conectar con la base de datos MySQL:', error.message);
    process.exit(1);
  }
};

iniciarServidor();
