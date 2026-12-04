const inscripciones = [];

let contador = 1;

function crearInscripcion(claseId, alumnoNombre, alumnoCorreo) {
  const inscripcion = {
    id: contador++,
    claseId,
    alumnoNombre,
    alumnoCorreo,
    estado: 'PENDIENTE',
  };
  inscripciones.push(inscripcion);
  return inscripcion;
}

function obtenerInscripciones() {
  return inscripciones;
}

function obtenerInscripcionPorId(id) {
  return inscripciones.find((inscripcion) => inscripcion.id === id);
}

function actualizarEstadoInscripcion(id, nuevoEstado) {
  const inscripcion = obtenerInscripcionPorId(id);
  if (!inscripcion) {
    return undefined;
  }
  inscripcion.estado = nuevoEstado;
  return inscripcion;
}

function eliminarInscripcion(id) {
  const index = inscripciones.findIndex((inscripcion) => inscripcion.id === id);
  if (index !== -1) {
    inscripciones.splice(index, 1);
    return true;
  }
  return false;
}

export {
  crearInscripcion,
  obtenerInscripciones,
  obtenerInscripcionPorId,
  actualizarEstadoInscripcion,
  eliminarInscripcion,
};
