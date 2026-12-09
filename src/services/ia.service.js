import 'dotenv/config';
import { GoogleGenAI } from '@google/genai';
import { ErrorHttp } from '../lib/error-http.js';
import * as inscripcionService from './inscripciones.service.js';
import * as claseService from './clases.service.js';

const MODELO = process.env.GEMINI_MODEL || 'gemini-3.8-flash';

const INSTRUCCIONES_BIENVENIDA = [
  'Eres el asistente de recepción de Estudio Prana Yoga, un espacio de bienestar y yoga con cupo limitado a 15 colchonetas por sesión.',
  'Tu tarea es redactar el borrador del mensaje de bienvenida para un alumno recién inscrito, confirmando su nombre, el nombre de la clase, la instructora asignada y el horario.',
  'Usa estrictamente los datos que te entregan. No inventes promociones, precios, disponibilidad de cupos ni horarios.',
  'Formato: máximo 3 frases, tono cercano, amable y sereno, tuteando y con un solo emoji.',
  'Termina invitándolo a llegar 10 minutos antes para acomodarse en su colchoneta.',
].join('\n');

const INSTRUCCIONES_DESCRIPCION_CLASE = [
  'Eres el redactor comercial de Estudio Prana Yoga, un estudio especializado en sesiones de máximo 15 personas.',
  'Tu tarea es escribir una descripción breve de una clase para el catálogo, usando el nombre, el horario y la instructora asignada.',
  'Usa solo los datos que te entregan. No inventes descuentos, horarios extra ni beneficios médicos.',
  'Formato: un solo párrafo de máximo 40 palabras, en español colombiano, sin emojis.',
].join('\n');

async function pedirAlModelo(instrucciones, datos) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error('Falta configurar GEMINI_API_KEY.');
  }

  const cliente = new GoogleGenAI({
    apiKey,
    httpOptions: { timeout: 15 * 1000 },
  });

  const respuesta = await cliente.models.generateContent({
    model: MODELO,
    contents: datos,
    config: {
      systemInstruction: instrucciones,
    },
  });

  const texto = respuesta.text?.trim();

  if (!texto) {
    throw new Error('La IA respondió un texto vacío.');
  }

  return texto;
}

async function generarTexto(instrucciones, datos) {
  try {
    return await pedirAlModelo(instrucciones, datos);
  } catch (err) {
    console.error(`La IA no respondió: ${err.message}`);

    throw new ErrorHttp(
      503,
      'El asistente de IA no está disponible ahora. Intenta de nuevo en unos minutos.',
    );
  }
}
export async function mensajeDeBienvenida(inscripcionId) {
  const inscripcion = await inscripcionService.buscarPorId(inscripcionId);

  if (inscripcion.estado === 'CANCELADA') {
    throw new ErrorHttp(
      409,
      `La inscripción ${inscripcion.id} está cancelada: no necesita mensaje de bienvenida.`,
    );
  }

  const clase = await claseService.buscarPorId(inscripcion.claseId);

  const datos = [
    `Alumno: ${inscripcion.nombre}`,
    `Clase: ${clase.nombre}`,
    `Instructora: ${clase.instructora}`,
    `Horario: ${clase.horario}`,
  ].join('\n');

  const mensaje = await generarTexto(INSTRUCCIONES_BIENVENIDA, datos);

  return {
    inscripcionId: inscripcion.id,
    correo: inscripcion.alumnoCorreo,
    mensaje,
  };
}



export async function descripcionDeClase(claseId) {
  const clase = await claseService.buscarPorId(claseId);

  const datos = [
    `Clase: ${clase.nombre}`,
    `Instructora: ${clase.instructora}`,
    `Horario: ${clase.horario}`,
  ].join('\n');

  const descripcion = await generarTexto(
    INSTRUCCIONES_DESCRIPCION_CLASE,
    datos,
  );

  return { claseId: clase.id, descripcion };
}