import * as clasesServices from '../services/clases.service.js';


export async function listarClases(req, res) {
  res.json(await clasesServices.listar());
}

export async function obtenerClase(req, res) {
  res.json(await clasesServices.buscarPorId(req.params.id));
}

export async function crearClase(req, res) {
  const clase = await clasesServices.crear(req.body);
  res.status(201).json(clase);
}

export async function actualizarClase(req, res) {
  res.json(await clasesServices.actualizar(req.params.id, req.body));
}

export async function eliminarClase(req, res) {
  await clasesServices.eliminar(req.params.id);
  res.status(204).end();
}
