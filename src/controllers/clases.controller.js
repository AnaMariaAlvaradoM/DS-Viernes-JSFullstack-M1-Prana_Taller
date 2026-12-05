import * as clasesService from '../services/clases.service.js';

export async function listarClases(req, res) {
  res.json(await clasesService.listar());
}

export async function obtenerClase(req, res) {
  res.json(await clasesService.buscarPorId(req.params.id));
}

export async function crearClase(req, res) {
  const clase = await clasesService.crear(req.body);
  res.status(201).json(clase);
}

export async function actualizarClase(req, res) {
  res.json(await clasesService.actualizar(req.params.id, req.body));
}

export async function eliminarClase(req, res) {
  await clasesService.eliminar(req.params.id);
  res.status(204).end();
}
