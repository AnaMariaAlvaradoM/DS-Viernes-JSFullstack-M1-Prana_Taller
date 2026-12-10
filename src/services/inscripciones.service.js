import prisma from '../lib/prisma.js';
import { ErrorHttp } from '../lib/error-http.js';
import { leerId, exigirTexto } from '../lib/validaciones.js';
import * as clasesService from './clases.service.js';

const ESTADOS = ['PENDIENTE', 'CONFIRMADA', 'CANCELADA', 'ASISTIO'];

function validarInscripcion(datos) {
  exigirTexto(datos, 'alumnoNombre');
  exigirTexto(datos, 'alumnoCorreo');
  if (!datos.alumnoCorreo.includes('@')) {
    throw new ErrorHttp(400, 'alumnoCorreo debe ser un correo válido (le falta la @)');
  }
}

async function verificarCupo(clase) {
  const ocupados = await prisma.inscripcion.count({
    where: { claseId: clase.id, estado: { not: 'CANCELADA' } },
  });
  if (ocupados >= clase.cupo) {
    throw new ErrorHttp(409, `La clase "${clase.nombre}" está llena: ya tiene ${ocupados} de ${clase.cupo} cupos ocupados`);
  }
}

export async function crear(datos = {}) {
  validarInscripcion(datos);
  const clase = await clasesService.buscarPorId(datos.claseId);
  await verificarCupo(clase);

  return prisma.inscripcion.create({
    data: {
      claseId: clase.id,
      alumnoNombre: datos.alumnoNombre,
      alumnoCorreo: datos.alumnoCorreo,
    },
  });
}

export function listar() {
  return prisma.inscripcion.findMany({ orderBy: { id: 'asc' } });
}

export async function buscarPorId(valorId) {
  const id = leerId(valorId, 'inscripción');
  const inscripcion = await prisma.inscripcion.findUnique({ where: { id } });
  if (!inscripcion) throw new ErrorHttp(404, `No existe la inscripción con id ${id}`);
  return inscripcion;
}

export async function cambiarEstado(valorId, estado) {
  const inscripcion = await buscarPorId(valorId);
  if (!ESTADOS.includes(estado)) {
    throw new ErrorHttp(400, `El estado debe ser uno de: ${ESTADOS.join(', ')}`);
  }
  return prisma.inscripcion.update({ where: { id: inscripcion.id }, data: { estado } });
}

export async function eliminar(valorId) {
  const inscripcion = await buscarPorId(valorId);
  await prisma.inscripcion.delete({ where: { id: inscripcion.id } });
}
