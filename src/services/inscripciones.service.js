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

export { crearInscripcion, obtenerInscripciones, obtenerInscripcionPorId };
