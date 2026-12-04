import express from 'express';
import {
  registrarInscripcion,
  listarInscripciones,
  obtenerInscripcion,
  actualizarEstado,
  borrarInscripcion,
} from '../controllers/inscripciones.controller.js';

const inscripcionRouter = express.Router();

inscripcionRouter.post('/', registrarInscripcion);
inscripcionRouter.get('/', listarInscripciones);
inscripcionRouter.get('/:id', obtenerInscripcion);
inscripcionRouter.patch('/:id', actualizarEstado);
inscripcionRouter.delete('/:id', borrarInscripcion);

export default inscripcionRouter;
