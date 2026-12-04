import prisma from '../lib/prisma.js';
import { ErrorHttp } from '../middlewares/errores.js';
import { validarId } from '../lib/validaciones.js';

function crearInscripcion(claseId, alumnoNombre, alumnoCorreo) {
  validarId(claseId);
  return prisma.inscripcion.create({
    data: { claseId, alumnoNombre, alumnoCorreo },
  });
}

function obtenerInscripciones() {
  return prisma.inscripcion.findMany();
}

async function buscarInscripcionPorId(id) {
  validarId(id);
  const inscripcion = await prisma.inscripcion.findUnique({ where: { id } });
  if (!inscripcion) {
    throw new ErrorHttp(
      404,
      `La inscripción con el id ${id} no fue encontrada`,
    );
  }
  return inscripcion;
}

async function actualizarInscripcion(id, nuevoEstado) {
  await buscarInscripcionPorId(id);
  return prisma.inscripcion.update({
    where: { id },
    data: { estado: nuevoEstado },
  });
}

async function eliminarInscripcion(id) {
  await buscarInscripcionPorId(id);
  await prisma.inscripcion.delete({ where: { id } });
}

export {
  crearInscripcion,
  obtenerInscripciones,
  buscarInscripcionPorId,
  actualizarInscripcion,
  eliminarInscripcion,
};
