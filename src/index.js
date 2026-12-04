// ============================================================
// Estudio Prana · API · Fase 1
// ============================================================
// Lee el enunciado completo en enunciados/fase-1.md
//
// Aquí construyes el servidor de Prana con Express:
//   GET /api/salud       → { "estado": "ok", "servicio": "prana-api" }
//   GET /api/clases      → el catálogo de clases del estudio
//   GET /api/clases/:id  → una clase, o 404 si no existe
//
// No cambies el puerto: los tests buscan tu servidor en el 3000.
// ============================================================

// Tu código aquí

import express from 'express';

const app = express();

app.get('/api/salud', (req, res) => {
  res.json({ estado: 'ok', servicio: 'prana-api' });
});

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

app.get('/api/clases', (req, res) => {
  res.json(clases);
});

app.get('/api/clases/:id', (req, res) => {
  const claseId = Number(req.params.id);
  const clase = clases.find((c) => c.id === claseId);

  if (!clase) {
    return res
      .status(404)
      .json({ error: `La clase con el id ${claseId} no fue encontrada` });
  }

  res.json(clase);
});

app.listen(3000, () => {
  console.log('Servidor corriendo en el puerto 3000');
});
