import * as iaService from '../services/ia.service.js';

export async function mensajeBienvenida(req, res) {
  res.json(await iaService.mensajeDeBienvenida(req.params.id));
}

export async function generarDescripcion(req, res) {
  res.json(await iaService.descripcionDeClase(req.params.id));
}