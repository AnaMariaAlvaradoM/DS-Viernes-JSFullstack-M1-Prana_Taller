const clases = [
  {
    id: 1,
    nombre: 'Hatha suave',
    instructora: 'Laura Parra',
    horario: 'Lunes 7:00 a. m.',
    cupo: 15,
  },
  {
    id: 2,
    nombre: 'Vinyasa flow',
    instructora: 'Ana Lopez',
    horario: 'Martes 6:00 p. m.',
    cupo: 5,
  },
  {
    id: 3,
    nombre: 'Yin yoga',
    instructora: 'Carla Perez',
    horario: 'Miércoles 7:00 p. m.',
    cupo: 8,
  },
  {
    id: 4,
    nombre: 'Yoga para principiantes',
    instructora: 'Sofia Alzate',
    horario: 'Jueves 12:00 m.',
    cupo: 12,
  },
];

function getClases() {
  return clases;
}

function getClaseById(id) {
  return clases.find((clase) => clase.id === id);
}

export { getClases, getClaseById };
