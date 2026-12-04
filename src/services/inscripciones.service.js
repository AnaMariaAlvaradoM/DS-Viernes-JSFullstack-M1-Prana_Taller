import prisma from '../lib/prisma.js';
import { ErrorHttp } from '../middlewares/errores.js';
import {
  validarId,
  validarInscripcion,
  validarEstado,
} from '../lib/validaciones.js';
import { buscarClasePorId } from './clases.service.js';

async function crearInscripcion(claseId, alumnoNombre, alumnoCorreo) {
  validarInscripcion(alumnoNombre, alumnoCorreo);
  validarId(claseId);
  const clase = await buscarClasePorId(claseId);
  const inscritos = await prisma.inscripcion.count({
    where: { claseId, estado: { not: 'CANCELADA' } },
  });

  if (inscritos >= clase.cupo) {
    throw new ErrorHttp(409, 'La clase ya está llena');
  }

  return await prisma.inscripcion.create({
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
  validarEstado(nuevoEstado);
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
