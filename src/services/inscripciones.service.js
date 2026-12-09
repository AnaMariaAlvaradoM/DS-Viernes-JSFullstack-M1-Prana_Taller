import prisma from '../lib/prisma.js';
import { ErrorHttp } from '../lib/error-http.js';
import { leerId, exigirTexto, exigirCorreo } from '../lib/validaciones.js';
import * as clasesService from './clases.service.js';

const ESTADOS = ['PENDIENTE', 'CONFIRMADA', 'CANCELADA', 'ASISTIO'];

function validarDatos(datos){
    exigirTexto(datos, 'alumnoNombre');
    exigirTexto(datos, 'alumnoCorreo'); 
    exigirCorreo(datos, 'alumnoCorreo');
    return leerId(datos.claseId, "clase");}


export async function crear(datos = {}) {
const claseId = validarDatos(datos);
const clase = await clasesService.buscarPorId(claseId);
  const cantidad = await prisma.inscripcion.count({ where: { claseId: clase.id, estado: {not: 'CANCELADA'} }, });
  if(cantidad >= clase.cupo){
    throw new ErrorHttp(409, `No se puede inscribir a la clase con id ${clase.id} porque ya está llena (cupo: ${clase.cupo})`);
  }

  return prisma.inscripcion.create({
    data: {
        claseId: clase.id,
        alumnoNombre: datos.alumnoNombre,
        alumnoCorreo: datos.alumnoCorreo,
    },
  });
};

export function listar(){
    return prisma.inscripcion.findMany({orderBy: {id: 'asc'}});
}

export async function buscarPorId(valorId){
    const id = leerId(valorId, 'inscripcion');
    const inscripcion = await prisma.inscripcion.findUnique({ where: { id } });

    if (!inscripcion) throw new ErrorHttp(404, `No existe la inscripcion con id ${valorId}`);
    return inscripcion;

}




export async function cambiarEstado(id, estado){
    const inscripcion = await buscarPorId(id);
    if(!ESTADOS.includes(estado)){
        throw new ErrorHttp(400, `El estado debe ser uno de: ${ESTADOS.join(', ')}`);
    }
        return prisma.inscripcion.update({ where: { id: inscripcion.id }, data: { estado } });

}

export async function eliminar(id){
    const inscripcion = await buscarPorId(id);
    await prisma.inscripcion.delete({ where: { id: inscripcion.id } }); 
}