import prisma from '../lib/prisma.js';
import { ErrorHttp } from '../middlewares/errores.js';
import { validarClase, validarId } from '../lib/validaciones.js';

function crearClase(datos) {
  validarClase(datos);
  const { nombre, instructora, horario, cupo } = datos;
  return prisma.clase.create({ data: { nombre, instructora, horario, cupo } });
}

function obtenerClases() {
  return prisma.clase.findMany();
}

async function buscarClasePorId(id) {
  validarId(id);
  const clase = await prisma.clase.findUnique({ where: { id } });
  if (!clase) {
    throw new ErrorHttp(404, `La clase con el id ${id} no fue encontrada`);
  }
  return clase;
}

async function actualizarClase(id, datos) {
  validarClase(datos);
  validarId(id);
  const { nombre, instructora, horario, cupo } = datos;
  await buscarClasePorId(id);
  return prisma.clase.update({
    where: { id },
    data: { nombre, instructora, horario, cupo },
  });
}

async function eliminarClase(id) {
  validarId(id);
  await buscarClasePorId(id);
  const inscripciones = await prisma.inscripcion.count({
    where: { claseId: id },
  });
  if (inscripciones > 0) {
    throw new ErrorHttp(
      409,
      'No se puede borrar: la clase tiene inscripciones asociadas',
    );
  }

  await prisma.clase.delete({ where: { id } });
}

export {
  obtenerClases,
  buscarClasePorId,
  crearClase,
  actualizarClase,
  eliminarClase,
};
