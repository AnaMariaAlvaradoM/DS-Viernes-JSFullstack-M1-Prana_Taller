import * as inscripcionesService from '../services/inscripciones.service.js';

export async function crearInscripcion(req, res) {
  const inscripcion = await inscripcionesService.crear(req.body);
  res.status(201).json(inscripcion);
}

export async function listarInscripciones(req, res) {
  res.json(await inscripcionesService.listar());
}

export async function obtenerInscripcion(req, res) {
  res.json(await inscripcionesService.buscarPorId(req.params.id));
}

export async function cambiarEstadoInscripcion(req, res) {
  res.json(await inscripcionesService.cambiarEstado(req.params.id, req.body?.estado));
}

export async function eliminarInscripcion(req, res) {
  await inscripcionesService.eliminar(req.params.id);
  res.status(204).end();
}
