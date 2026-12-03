const clases = [
  { id: 1, nombre: 'Hatha suave', instructora: 'Lucía Ortiz', horario: 'Lunes 7:00 a. m.', cupo: 15 },
  { id: 2, nombre: 'Vinyasa flow', instructora: 'Camila Rojas', horario: 'Martes 6:00 p. m.', cupo: 12 },
  { id: 3, nombre: 'Yoga restaurativo', instructora: 'Valentina Gómez', horario: 'Miércoles 7:30 p. m.', cupo: 10 },
  { id: 4, nombre: 'Ashtanga básico', instructora: 'Lucía Ortiz', horario: 'Sábado 9:00 a. m.', cupo: 15 },
];

export function listar() {
  return clases;
}

export function buscarPorId(id) {
  return clases.find((c) => c.id === id);
}
