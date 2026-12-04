import { getClases, getClaseById } from '../services/clases.service.js';

async function listarClases(req, res) {
  const clases = await getClases();
  res.json(clases);
}

async function obtenerClaseById(req, res) {
  const claseId = Number(req.params.id);
  const clase = await getClaseById(claseId);

  res.json(clase);
}

export { listarClases, obtenerClaseById };
