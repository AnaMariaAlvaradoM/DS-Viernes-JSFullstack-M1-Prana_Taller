import OpenAI from 'openai';
import { inscripcionesService } from './inscripciones.service.js';
import { clasesService } from './clases.service.js';
import { ErrorHttp } from '../utils/error-http.js'; // Ajusta la ruta si tu clase ErrorHttp está en otro archivo

const INSTRUCCIONES_BIENVENIDA = [
  'Rol: Eres el asistente de redacción de Estudio Prana Yoga, redactando un borrador para que Lucía Ortiz lo revise antes de enviarlo.',
  'Tarea: Redacta un mensaje de bienvenida para un alumno recién inscrito usando únicamente los datos reales de su inscripción y su clase.',
  'Límites: Usa solo los datos entregados; no inventes precios, promociones, descuentos ni horarios.',
  'Formato: Escribe en español, con tono cálido y cercano, en un solo párrafo breve (máximo 4 o 5 líneas), sin asunto ni saludos genéricos inventados.'
].join('\n');

export const iaService = {
  async generarBienvenida(id) {
    // Si buscarPorId valida el formato del id, arrojará 400 si no es número
    // y 404 si la inscripción no existe, sin llegar a llamar a la IA.
    const inscripcion = await inscripcionesService.buscarPorId(id);

    if (!inscripcion) {
      throw new ErrorHttp(404, 'Inscripción no encontrada');
    }

    if (inscripcion.estado === 'CANCELADA') {
      throw new ErrorHttp(409, 'No se puede generar bienvenida para una inscripción cancelada');
    }

    const claseId = inscripcion.claseId ?? inscripcion.clase_id;
    const clase = await clasesService.buscarPorId(claseId);

    if (!clase) {
      throw new ErrorHttp(404, 'Clase asociada no encontrada');
    }

    const datosEntrada = {
      alumno: inscripcion.alumnoNombre ?? inscripcion.nombreAlumno ?? inscripcion.nombre ?? '',
      correo: inscripcion.correo ?? inscripcion.email ?? '',
      clase: clase.nombre ?? clase.titulo ?? '',
      instructora: clase.instructora ?? clase.instructor ?? '',
      horario: clase.horario ?? clase.hora ?? clase.fechaHora ?? ''
    };

    const model = process.env.OPENAI_MODEL || 'gpt-6-luna';

    // Se instancia dentro de la función para tomar process.env.OPENAI_API_KEY
    // y process.env.OPENAI_BASE_URL (usado por el servidor de pruebas en el puerto 4011).
    const cliente = new OpenAI({
      timeout: 15 * 1000,
      maxRetries: 1
    });

    let respuesta;
    try {
      respuesta = await cliente.responses.create({
        model,
        instructions: INSTRUCCIONES_BIENVENIDA,
        input: JSON.stringify(datosEntrada)
      });
    } catch (error) {
      throw new ErrorHttp(503, 'El servicio de inteligencia artificial no está disponible en este momento');
    }

    const mensaje = respuesta?.output_text?.trim();
    if (!mensaje) {
      throw new ErrorHttp(503, 'El servicio de inteligencia artificial devolvió una respuesta vacía');
    }

    return {
      inscripcionId: inscripcion.id,
      correo: datosEntrada.correo,
      mensaje
    };
  }
};