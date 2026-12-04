import {
  crearInscripcion,
  obtenerInscripciones,
  buscarInscripcionPorId,
  actualizarInscripcion,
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

async function verInscripcion(req, res) {
  const inscripcionId = Number(req.params.id);
  const inscripcion = await buscarInscripcionPorId(inscripcionId);
  res.json(inscripcion);
}

async function modificarInscripcion(req, res) {
  const inscripcionId = Number(req.params.id);
  const nuevoEstado = req.body.estado;
  const inscripcion = await actualizarInscripcion(
    inscripcionId,
    nuevoEstado,
  );
  res.json(inscripcion);
}

async function borrarInscripcion(req, res) {
  const inscripcionId = Number(req.params.id);
  await eliminarInscripcion(inscripcionId);
  res.status(204).end();
}

export {
  registrarInscripcion,
  listarInscripciones,
  verInscripcion,
  modificarInscripcion,
  borrarInscripcion,
};
