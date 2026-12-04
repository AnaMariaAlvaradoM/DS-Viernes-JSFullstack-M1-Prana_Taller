import express from 'express';
import {
  listarClases,
  obtenerClaseById,
} from '../controllers/clases.controller.js';

const router = express.Router();

router.get('/', listarClases);

router.get('/:id', obtenerClaseById);

export default router;
