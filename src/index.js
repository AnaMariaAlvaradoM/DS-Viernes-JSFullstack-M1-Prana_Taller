import express from 'express';

const app = express();
const PUERTO = 3000;

const clases = [
  { id: 1, nombre: 'Hatha suave', instructora: 'Lucía Ortiz', horario: 'Lunes 7:00 a. m.', cupo: 15 },
  { id: 2, nombre: 'Vinyasa flow', instructora: 'Camila Rojas', horario: 'Martes 6:00 p. m.', cupo: 12 },
  { id: 3, nombre: 'Yoga restaurativo', instructora: 'Valentina Gómez', horario: 'Miércoles 7:30 p. m.', cupo: 10 },
  { id: 4, nombre: 'Ashtanga básico', instructora: 'Lucía Ortiz', horario: 'Sábado 9:00 a. m.', cupo: 15 },
];

app.get('/api/salud', (req, res) => {
  res.json({ estado: 'ok', servicio: 'prana-api' });
});

app.get('/api/clases', (req, res) => {
  res.json(clases);
});

app.get('/api/clases/:id', (req, res) => {
  const id = Number(req.params.id);
  const clase = clases.find((c) => c.id === id);

  if (!clase) {
    return res.status(404).json({ error: `No existe la clase con id ${id}` });
  }

  res.json(clase);
});

app.listen(PUERTO, () => {
  console.log(`Prana API escuchando en http://localhost:${PUERTO}`);
});
