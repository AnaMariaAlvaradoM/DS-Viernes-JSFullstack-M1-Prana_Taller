import { Router } from 'express';
import { generarBienvenida } from '../controllers/ia.controller.js';

const router = Router();

router.post('/inscripciones/:id/bienvenida', generarBienvenida);

export default router;
