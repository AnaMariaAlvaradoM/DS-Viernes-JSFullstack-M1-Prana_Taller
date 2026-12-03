import { Router } from 'express';
import {
  listarClases,
  obtenerClase,
  crearClase,
  actualizarClase,
  eliminarClase,
} from '../controllers/clases.controller.js';

const router = Router();

router.get('/', listarClases);
router.get('/:id', obtenerClase);
router.post('/', crearClase);
router.put('/:id', actualizarClase);
router.delete('/:id', eliminarClase);

export default router;
