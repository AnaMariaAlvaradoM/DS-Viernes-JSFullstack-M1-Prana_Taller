import express from 'express';
import clasesRouter from './routes/clases.routes.js';
import inscripcionesRouter from './routes/inscripciones.routes.js';
import { manejarErrores } from './middlewares/errores.js';
import iaRouter from './routes/ia.routes.js';

const app = express();

app.use(express.json());

app.use('/api/clases', clasesRouter);

app.use('/api/inscripciones', inscripcionesRouter);

app.get('/api/salud', (req, res) => {
  res.json({ estado: 'ok', servicio: 'prana-api' });
});

app.use('/api/ia', iaRouter);

app.use(manejarErrores);

export default app;
