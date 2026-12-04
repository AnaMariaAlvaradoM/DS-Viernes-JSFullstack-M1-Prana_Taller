import { ErrorHttp } from '../middlewares/errores.js';

function validarClase(datos) {
  const { nombre, instructora, horario, cupo } = datos;
  if (!nombre || !instructora || !horario || cupo === undefined) {
    throw new ErrorHttp(400, 'Todos los campos son requeridos');
  }
  if (!Number.isInteger(cupo) || cupo < 1 || cupo > 15) {
    throw new ErrorHttp(400, 'El cupo debe ser un número entre 1 y 15');
  }
}
function validarId(id) {
  if (!Number.isInteger(id) || id < 1) {
    throw new ErrorHttp(400, 'El id debe ser un número entero positivo');
  }
}
export { validarClase, validarId };
