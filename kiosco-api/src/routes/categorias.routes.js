import { Router } from 'express';
import { requiereAutenticacion } from '../middlewares/requiereAutenticacion.js';
import {
  listar,
  crear,
  actualizar,
  eliminar
} from '../controllers/categorias.controller.js';

const router = Router();

// Todas las rutas de categorías requieren un JWT válido
router.use(requiereAutenticacion);

router.get('/', listar);
router.post('/', crear);
router.put('/:id', actualizar);
router.delete('/:id', eliminar);

export default router;
