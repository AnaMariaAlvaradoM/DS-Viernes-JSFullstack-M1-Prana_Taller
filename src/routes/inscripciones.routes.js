import express from 'express';
import {
  registrarInscripcion,
  listarInscripciones,
  verInscripcion,
  modificarInscripcion,
  borrarInscripcion,
} from '../controllers/inscripciones.controller.js';

const inscripcionesRouter = express.Router();

inscripcionesRouter.post('/', registrarInscripcion);
inscripcionesRouter.get('/', listarInscripciones);
inscripcionesRouter.get('/:id', verInscripcion);
inscripcionesRouter.patch('/:id', modificarInscripcion);
inscripcionesRouter.delete('/:id', borrarInscripcion);

export default inscripcionesRouter;
