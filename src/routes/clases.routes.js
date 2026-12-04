import express from 'express';
import {
  listarClases,
  obtenerClaseById,
} from '../controllers/clases.controller.js';

const claseRouter = express.Router();

claseRouter.get('/', listarClases);

claseRouter.get('/:id', obtenerClaseById);

export default claseRouter;
