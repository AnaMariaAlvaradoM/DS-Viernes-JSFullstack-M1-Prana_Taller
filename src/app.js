import express from 'express';
import clasesRouter from './routes/clases.routes.js';
import inscripcionRouter from './routes/inscripciones.routes.js';

const app = express();

app.use(express.json());

app.use('/api/clases', clasesRouter);

app.use('/api/inscripciones', inscripcionRouter);

app.get('/api/salud', (req, res) => {
  res.json({ estado: 'ok', servicio: 'prana-api' });
});

export default app;
