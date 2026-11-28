import * as inscripcionesServices from '../services/inscripciones.service.js';

export async function listarInscripciones(req, res){
    res.json(await inscripcionesServices.listar());
}

export async function crearInscripcion(req, res){
    const inscripcion = await inscripcionesServices.crear(req.body);
    res.status(201).json(inscripcion);
}

export async function obtenerInscripcion(req, res){
    res.json(await inscripcionesServices.buscarPorId(req.params.id));
}

export async function cambiarEstado(req, res){
    res.json(await inscripcionesServices.cambiarEstado(req.params.id, req.body.estado));
}


export async function eliminarInscripcion(req, res){
    await inscripcionesServices.eliminar(req.params.id);
    res.status(204).end();
}

