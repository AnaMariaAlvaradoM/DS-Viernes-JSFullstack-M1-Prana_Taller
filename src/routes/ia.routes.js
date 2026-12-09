import { Router } from 'express';
import { mensajeBienvenida, generarDescripcion } from '../controllers/ia.controller.js';

const router = Router();

router.post('/:id/bienvenida', mensajeBienvenida);
router.post('/:id/descripcion', generarDescripcion);

export default router;
