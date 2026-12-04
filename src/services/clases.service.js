import prisma from '../lib/prisma.js';
import { ErrorHttp } from '../lib/error-http.js';
import { leerId, exigirTexto } from '../lib/validaciones.js';

const CUPO_MAXIMO = 15;

function validarClase(datos) {
  exigirTexto(datos, 'nombre');
  exigirTexto(datos, 'instructora');
  exigirTexto(datos, 'horario');
  if (!Number.isInteger(datos.cupo) || datos.cupo < 1 || datos.cupo > CUPO_MAXIMO) {
    throw new ErrorHttp(400, `cupo debe ser un número entero entre 1 y ${CUPO_MAXIMO} (el salón tiene ${CUPO_MAXIMO} colchonetas)`);
  }
}

export function listar() {
  return prisma.clase.findMany({ orderBy: { id: 'asc' } });
}

export async function buscarPorId(valorId) {
  const id = leerId(valorId, 'clase');
  const clase = await prisma.clase.findUnique({ where: { id } });
  if (!clase) throw new ErrorHttp(404, `No existe la clase con id ${id}`);
  return clase;
}

export function crear(datos = {}) {
  validarClase(datos);
  return prisma.clase.create({
    data: { nombre: datos.nombre, instructora: datos.instructora, horario: datos.horario, cupo: datos.cupo },
  });
}

export async function actualizar(valorId, datos = {}) {
  const clase = await buscarPorId(valorId);
  validarClase(datos);
  return prisma.clase.update({
    where: { id: clase.id },
    data: { nombre: datos.nombre, instructora: datos.instructora, horario: datos.horario, cupo: datos.cupo },
  });
}

export async function eliminar(valorId) {
  const clase = await buscarPorId(valorId);
  const inscripciones = await prisma.inscripcion.count({ where: { claseId: clase.id } });
  if (inscripciones > 0) {
    throw new ErrorHttp(409, `No se puede eliminar "${clase.nombre}": tiene ${inscripciones} inscripción(es) registradas`);
  }
  await prisma.clase.delete({ where: { id: clase.id } });
}
