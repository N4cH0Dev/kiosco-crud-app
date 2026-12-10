import { Router } from 'express';
import { requiereAutenticacion } from '../middlewares/requiereAutenticacion.js';
import {
  listar,
  listarAlertas,
  obtenerPorId,
  crear,
  actualizar,
  eliminar
} from '../controllers/productos.controller.js';

const router = Router();

// Todas las rutas de productos requieren un JWT válido
router.use(requiereAutenticacion);

router.get('/', listar);
router.get('/alertas', listarAlertas);
router.get('/:id', obtenerPorId);
router.post('/', crear);
router.put('/:id', actualizar);
router.delete('/:id', eliminar);

export default router;
