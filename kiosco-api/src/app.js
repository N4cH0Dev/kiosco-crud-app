import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.routes.js';
import productosRoutes from './routes/productos.routes.js';
import { rutaNoEncontrada, manejarErrores } from './middlewares/manejarErrores.js';

const app = express();

// Middlewares globales
app.use(cors({ origin: process.env.FRONTEND_URL }));
app.use(express.json());

// Enrutadores principales bajo el prefijo /api
app.use('/api/auth', authRoutes);
app.use('/api/productos', productosRoutes);

// Middlewares de manejo de rutas no encontradas y errores (siempre al final)
app.use(rutaNoEncontrada);
app.use(manejarErrores);

export default app;
