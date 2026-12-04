import { generarBienvenida } from '../services/ia.service.js';

async function crearBienvenida(req, res) {
  const inscripcionId = Number(req.params.id);
  const bienvenida = await generarBienvenida(inscripcionId);
  res.json(bienvenida);
}

export { crearBienvenida };
