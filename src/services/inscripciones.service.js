import prisma from '../lib/prisma.js';

function crearInscripcion(claseId, alumnoNombre, alumnoCorreo) {
  return prisma.inscripcion.create({
    data: { claseId, alumnoNombre, alumnoCorreo },
  });
}

function obtenerInscripciones() {
  return prisma.inscripcion.findMany();
}

function obtenerInscripcionPorId(id) {
  return prisma.inscripcion.findUnique({ where: { id } });
}

async function actualizarEstadoInscripcion(id, nuevoEstado) {
  const inscripcion = await obtenerInscripcionPorId(id);
  if (!inscripcion) {
    return undefined;
  }
  return prisma.inscripcion.update({
    where: { id },
    data: { estado: nuevoEstado },
  });
}

async function eliminarInscripcion(id) {
  const inscripcion = await obtenerInscripcionPorId(id);
  if (!inscripcion) {
    return false;
  }
  await prisma.inscripcion.delete({ where: { id } });
  return true;
}

export {
  crearInscripcion,
  obtenerInscripciones,
  obtenerInscripcionPorId,
  actualizarEstadoInscripcion,
  eliminarInscripcion,
};
