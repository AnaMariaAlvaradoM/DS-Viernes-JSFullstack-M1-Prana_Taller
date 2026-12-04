import prisma from '../src/lib/prisma.js';

const clases = [
  { nombre: 'Hatha suave', instructora: 'Lucía Ortiz', horario: 'Lunes 7:00 a. m.', cupo: 15 },
  { nombre: 'Vinyasa flow', instructora: 'Camila Rojas', horario: 'Martes 6:00 p. m.', cupo: 12 },
  { nombre: 'Yoga restaurativo', instructora: 'Valentina Gómez', horario: 'Miércoles 7:30 p. m.', cupo: 10 },
  { nombre: 'Ashtanga básico', instructora: 'Lucía Ortiz', horario: 'Sábado 9:00 a. m.', cupo: 15 },
];

const cantidad = await prisma.clase.count();

if (cantidad === 0) {
  await prisma.clase.createMany({ data: clases });
  console.log(`Catálogo creado: ${clases.length} clases`);
} else {
  console.log(`El catálogo ya tiene ${cantidad} clases: no se cambió nada`);
}

await prisma.$disconnect();
