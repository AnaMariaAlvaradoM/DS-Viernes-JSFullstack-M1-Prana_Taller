import prisma from '../src/lib/prisma.js';

async function main() {
  const total = await prisma.clase.count();

  if (total === 0) {
    await prisma.clase.createMany({
      data: [
        {
          nombre: 'Hatha suave',
          instructora: 'Laura Parra',
          horario: 'Lunes 7:00 a. m.',
          cupo: 15,
        },
        {
          nombre: 'Vinyasa flow',
          instructora: 'Ana Lopez',
          horario: 'Martes 6:00 p. m.',
          cupo: 12,
        },
        {
          nombre: 'Yin yoga',
          instructora: 'Carla Perez',
          horario: 'Miércoles 7:00 p. m.',
          cupo: 8,
        },
        {
          nombre: 'Yoga para principiantes',
          instructora: 'Sofia Alzate',
          horario: 'Jueves 12:00 m.',
          cupo: 12,
        },
      ],
    });
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => {
    prisma.$disconnect();
  });
