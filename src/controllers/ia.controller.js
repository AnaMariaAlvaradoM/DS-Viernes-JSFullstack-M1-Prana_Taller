import * as iaService from '../services/ia.service.js';

export async function generarBienvenida(req, res) {
  res.json(await iaService.redactarBienvenida(req.params.id));
}
