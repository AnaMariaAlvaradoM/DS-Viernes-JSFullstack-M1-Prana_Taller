import { getClases, getClaseById } from '../services/clases.service.js';

async function listarClases(req, res) {
  const clases = await getClases();
  res.json(clases);
}

async function obtenerClaseById(req, res) {
  const claseId = Number(req.params.id);
  const clase = await getClaseById(claseId);

  if (!clase) {
    return res
      .status(404)
      .json({ error: `La clase con el id ${claseId} no fue encontrada` });
  }

  res.json(clase);
}

export { listarClases, obtenerClaseById };
