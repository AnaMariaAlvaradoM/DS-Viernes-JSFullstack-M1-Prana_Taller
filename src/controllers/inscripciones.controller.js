import {
  crearInscripcion,
  obtenerInscripciones,
  obtenerInscripcionPorId,
} from '../services/inscripciones.service.js';

function registrarInscripcion(req, res) {
  const inscripcion = crearInscripcion(
    req.body.claseId,
    req.body.alumnoNombre,
    req.body.alumnoCorreo,
  );
  res.status(201).json(inscripcion);
}

function listarInscripciones(req, res) {
  const inscripciones = obtenerInscripciones();
  res.json(inscripciones);
}

function obtenerInscripcion(req, res) {
  const inscripcionId = Number(req.params.id);
  const inscripcion = obtenerInscripcionPorId(inscripcionId);
  if (!inscripcion) {
    return res.status(404).json({
      error: `La inscripción con el id ${inscripcionId} no fue encontrada`,
    });
  }
  res.json(inscripcion);
}

export { registrarInscripcion, listarInscripciones, obtenerInscripcion };
