import OpenAI from 'openai';
import { ErrorHttp } from '../lib/error-http.js';
import * as inscripcionesService from './inscripciones.service.js';
import * as clasesService from './clases.service.js';

const INSTRUCCIONES = [
  'Rol: eres el asistente de recepción de Estudio Prana Yoga y redactas mensajes para Lucía, la dueña del estudio.',
  'Tarea: escribe el mensaje de bienvenida para un alumno que acaba de inscribirse en una clase.',
  'Límites: usa solo los datos que te entrego (alumno, clase, instructora y horario). No inventes precios, promociones, descuentos ni horarios distintos.',
  'Formato: en español, con tono cálido y cercano (tutea al alumno), de 2 a 3 frases, con uno o dos emojis como máximo, y firma "Lucía, Estudio Prana".',
].join('\n');

export async function redactarBienvenida(valorId) {
  const inscripcion = await inscripcionesService.buscarPorId(valorId);

  if (inscripcion.estado === 'CANCELADA') {
    throw new ErrorHttp(409, `La inscripción ${inscripcion.id} está cancelada: no necesita mensaje de bienvenida`);
  }

  const clase = await clasesService.buscarPorId(inscripcion.claseId);

  const datos = [
    `Alumno: ${inscripcion.alumnoNombre}`,
    `Clase: ${clase.nombre}`,
    `Instructora: ${clase.instructora}`,
    `Horario: ${clase.horario}`,
  ].join('\n');

  let mensaje;
  try {
    const cliente = new OpenAI({ timeout: 15 * 1000, maxRetries: 1 });
    const respuesta = await cliente.responses.create({
      model: process.env.OPENAI_MODEL || 'gpt-6-luna',
      instructions: INSTRUCCIONES,
      input: datos,
    });
    mensaje = respuesta.output_text?.trim();
  } catch (error) {
    console.error('Falló la IA:', error.message);
    throw new ErrorHttp(503, 'El asistente de IA no está disponible en este momento. Intenta de nuevo en unos minutos.');
  }

  if (!mensaje) {
    throw new ErrorHttp(503, 'El asistente de IA no devolvió ningún mensaje. Intenta de nuevo en unos minutos.');
  }

  return {
    inscripcionId: inscripcion.id,
    correo: inscripcion.alumnoCorreo,
    mensaje,
  };
}
