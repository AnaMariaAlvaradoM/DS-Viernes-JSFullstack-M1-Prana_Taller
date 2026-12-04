import express from 'express';
import router from './routes/clases.routes.js';

const app = express();

app.use(express.json());

app.use('/api/clases', router);

app.get('/api/salud', (req, res) => {
  res.json({ estado: 'ok', servicio: 'prana-api' });
});

export default app;
