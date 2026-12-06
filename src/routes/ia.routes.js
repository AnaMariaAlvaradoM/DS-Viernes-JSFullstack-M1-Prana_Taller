import express from 'express';
import { crearBienvenida } from '../controllers/ia.controller.js';

const iaRouter = express.Router();

iaRouter.post('/inscripciones/:id/bienvenida', crearBienvenida);

export default iaRouter;
