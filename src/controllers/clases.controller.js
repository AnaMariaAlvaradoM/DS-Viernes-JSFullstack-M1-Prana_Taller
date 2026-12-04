import {
  obtenerClases,
  buscarClasePorId,
  crearClase,
  actualizarClase,
  eliminarClase,
} from '../services/clases.service.js';

async function registrarClase(req, res) {
  const clase = await crearClase(req.body);
  res.status(201).json(clase);
}

async function listarClases(req, res) {
  const clases = await obtenerClases();
  res.json(clases);
}

async function verClase(req, res) {
  const claseId = Number(req.params.id);
  const clase = await buscarClasePorId(claseId);

  res.json(clase);
}

async function modificarClase(req, res) {
  const claseId = Number(req.params.id);
  const clase = await actualizarClase(claseId, req.body);
  res.json(clase);
}

async function borrarClase(req, res) {
  const claseId = Number(req.params.id);
  await eliminarClase(claseId);
  res.status(204).send();
}

export { registrarClase, listarClases, verClase, modificarClase, borrarClase };
