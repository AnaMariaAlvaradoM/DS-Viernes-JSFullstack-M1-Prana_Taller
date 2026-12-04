import prisma from "../src/lib/prisma.js";

const clases = [
  { nombre: "Hatha suave", instructora: "Lucía Ortiz", horario: "Lunes 7:00 a.m.", cupo: 15 },
  { nombre: "Vinyasa Yoga", instructora: "Paola Sanchez", horario: "Lunes 7:00 a.m.", cupo: 14 },
  { nombre: "Power Yoga", instructora: "Daviana Herrera", horario: "Lunes 7:00 a.m.", cupo: 13 },
  { nombre: "Yoga restaurativo", instructora: "Adriana Martinez", horario: "Lunes 7:00 a.m.", cupo: 12 },
];

try {
  for (const clase of clases) {
    const { nombre, ...datos } = clase;

    const resultado = await prisma.clase.updateMany({
      where: { nombre },
      data: datos,
    });

    if (resultado.count === 0) {
      await prisma.clase.create({ data: clase });
    }
  }

  console.log("Clases actualizadas o creadas sin duplicarlas");
} finally {
  await prisma.$disconnect();
}