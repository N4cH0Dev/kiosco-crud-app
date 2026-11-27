import { Router } from 'express';
import { requiereAutenticacion } from '../middlewares/requiereAutenticacion.js';
import { crear, listar, obtenerDetalle } from '../controllers/ventas.controller.js';

const router = Router();

// Todas las rutas de ventas requieren un JWT válido
router.use(requiereAutenticacion);

router.post('/', crear);
router.get('/', listar);
router.get('/:id', obtenerDetalle);

export default router;
