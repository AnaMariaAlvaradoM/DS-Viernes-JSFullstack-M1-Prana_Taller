import express from 'express';
import {
  registrarInscripcion,
  listarInscripciones,
  obtenerInscripcion,
} from '../controllers/inscripciones.controller.js';

const inscripcionRouter = express.Router();

inscripcionRouter.post('/', registrarInscripcion);
inscripcionRouter.get('/', listarInscripciones);
inscripcionRouter.get('/:id', obtenerInscripcion);

export default inscripcionRouter;
