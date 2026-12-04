import OpenAI from 'openai';
import { ErrorHttp } from '../middlewares/errores.js';
import { buscarInscripcionPorId } from './inscripciones.service.js';
import { buscarClasePorId } from './clases.service.js';

async function generarBienvenida(id) {
  const inscripcion = await buscarInscripcionPorId(id);
  const clase = await buscarClasePorId(inscripcion.claseId);

  if (inscripcion.estado === 'CANCELADA') {
    throw new ErrorHttp(409, 'La inscripción está cancelada.');
  }

  const instrucciones = `
    Eres un asistente virtual de Estudio Prana
    Tu tarea es ayudar a crear mensajes de bienvenida para nuevos estudiantes,
    Solo puedes usar datos que se te proporcionan, no inventes información, tampoco hagas promociones, ni precios, ni horarios de clases
    Hazlo en español, que no sea muy largo, pero tampoco muy corto y que tenga un tono amigable formal.`;

  const datos = `
    Alumno: ${inscripcion.alumnoNombre}
    Clase: ${clase.nombre}
    Instructora: ${clase.instructora}
    Horario: ${clase.horario}
    `;

  let respuesta;
  try {
    const cliente = new OpenAI({ timeout: 15 * 1000, maxRetries: 1 });
    respuesta = await cliente.responses.create({
      model: process.env.OPENAI_MODEL || 'gpt-6-luna',
      instructions: instrucciones,
      input: datos,
    });
  } catch (error) {
    throw new ErrorHttp(503, 'Error al generar la bienvenida');
  }

  if (!respuesta.output_text) {
    throw new ErrorHttp(503, 'Error al generar la bienvenida');
  }

  return {
    inscripcionId: inscripcion.id,
    correo: inscripcion.alumnoCorreo,
    mensaje: respuesta.output_text,
  };
}

export { generarBienvenida };
