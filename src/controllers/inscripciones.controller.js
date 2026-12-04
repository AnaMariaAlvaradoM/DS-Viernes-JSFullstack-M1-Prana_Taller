import {
  crearInscripcion,
  obtenerInscripciones,
  obtenerInscripcionPorId,
  actualizarEstadoInscripcion,
  eliminarInscripcion,
} from '../services/inscripciones.service.js';

async function registrarInscripcion(req, res) {
  const inscripcion = await crearInscripcion(
    req.body.claseId,
    req.body.alumnoNombre,
    req.body.alumnoCorreo,
  );
  res.status(201).json(inscripcion);
}

async function listarInscripciones(req, res) {
  const inscripciones = await obtenerInscripciones();
  res.json(inscripciones);
}

function inscripcionNoEncontrada(res, inscripcionId) {
  return res.status(404).json({
    error: `La inscripción con el id ${inscripcionId} no fue encontrada`,
  });
}

async function obtenerInscripcion(req, res) {
  const inscripcionId = Number(req.params.id);
  const inscripcion = await obtenerInscripcionPorId(inscripcionId);
  if (!inscripcion) {
    return inscripcionNoEncontrada(res, inscripcionId);
  }
  res.json(inscripcion);
}

async function actualizarEstado(req, res) {
  const inscripcionId = Number(req.params.id);
  const nuevoEstado = req.body.estado;

  const inscripcion = await actualizarEstadoInscripcion(
    inscripcionId,
    nuevoEstado,
  );
  if (!inscripcion) {
    return inscripcionNoEncontrada(res, inscripcionId);
  }
  res.json(inscripcion);
}

async function borrarInscripcion(req, res) {
  const inscripcionId = Number(req.params.id);

  const eliminada = await eliminarInscripcion(inscripcionId);
  if (!eliminada) {
    return inscripcionNoEncontrada(res, inscripcionId);
  }
  res.status(204).end();
}

export {
  registrarInscripcion,
  listarInscripciones,
  obtenerInscripcion,
  actualizarEstado,
  borrarInscripcion,
};
