import prisma from '../lib/prisma.js';
import { ErrorHttp } from '../middlewares/errores.js';

function getClases() {
  return prisma.clase.findMany();
}

async function getClaseById(id) {
  const clase = await prisma.clase.findUnique({ where: { id } });
  if (!clase) {
    throw new ErrorHttp(404, `La clase con el id ${id} no fue encontrada`);
  }
  return clase;
}

export { getClases, getClaseById };
