import { Router } from 'express';
import { iaController } from '../controllers/ia.controller.js';

const router = Router();

router.post('/inscripciones/:id/bienvenida', iaController.crearBienvenida);

export default router;