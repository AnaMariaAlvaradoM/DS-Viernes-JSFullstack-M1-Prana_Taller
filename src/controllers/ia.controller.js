import { iaService } from '../services/ia.service.js';

export const iaController = {
  async crearBienvenida(req, res, next) {
    try {
      const resultado = await iaService.generarBienvenida(req.params.id);
      return res.status(200).json(resultado);
    } catch (error) {
      return next(error);
    }
  }
};