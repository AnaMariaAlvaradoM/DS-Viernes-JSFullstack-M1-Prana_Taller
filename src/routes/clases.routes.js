import express from 'express';
import {
  registrarClase,
  listarClases,
  verClase,
  modificarClase,
  borrarClase,
} from '../controllers/clases.controller.js';

const clasesRouter = express.Router();

clasesRouter.post('/', registrarClase);

clasesRouter.get('/', listarClases);

clasesRouter.get('/:id', verClase);

clasesRouter.put('/:id', modificarClase);

clasesRouter.delete('/:id', borrarClase);

export default clasesRouter;
