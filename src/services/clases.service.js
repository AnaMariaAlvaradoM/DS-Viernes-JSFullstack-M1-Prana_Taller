import prisma from '../lib/prisma.js';

function getClases() {
  return prisma.clase.findMany();
}

function getClaseById(id) {
  return prisma.clase.findUnique({ where: { id: id } });
}

export { getClases, getClaseById };
