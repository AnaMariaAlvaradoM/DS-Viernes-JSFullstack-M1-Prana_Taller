import { getClases, getClaseById } from '../services/clases.service.js';

function listarClases(req, res) {
  const clases = getClases();
  res.json(clases);
}

function obtenerClaseById(req, res) {
  const claseId = Number(req.params.id);
  const clase = getClaseById(claseId);

  if (!clase) {
    return res
      .status(404)
      .json({ error: `La clase con el id ${claseId} no fue encontrada` });
  }

  res.json(clase);
}

export { listarClases, obtenerClaseById };
