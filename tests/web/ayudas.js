// Ayudas para las pruebas de la interfaz (carpeta web/). NO modifiques este archivo.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { AxiosError } from "axios";

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

export function existe(ruta) {
  return fs.existsSync(path.join(RAIZ, ruta));
}

export function leer(ruta) {
  if (!existe(ruta)) throw new Error(`Falta el archivo ${ruta}`);
  return fs.readFileSync(path.join(RAIZ, ruta), "utf8");
}

export function codigoSinComentarios(ruta) {
  return leer(ruta)
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, "")
    .replace(/(^|[^:])\/\/.*$/gm, "$1");
}

export function archivosDe(carpeta, extension) {
  const base = path.join(RAIZ, carpeta);
  if (!fs.existsSync(base)) return [];
  return fs
    .readdirSync(base, { recursive: true })
    .filter((f) => f.endsWith(extension) && !f.includes("node_modules"))
    .map((f) => path.join(carpeta, f).replace(/\\/g, "/"));
}

// Carga un archivo del estudiante. Si no existe, la prueba falla con un mensaje claro.
export async function cargar(ruta) {
  if (!existe(ruta)) throw new Error(`Falta el archivo ${ruta}`);
  return import(/* @vite-ignore */ `../../${ruta}`);
}

export async function componente(ruta) {
  const modulo = await cargar(ruta);
  if (typeof modulo.default !== "function") {
    throw new Error(`${ruta} debe tener un export default con el componente`);
  }
  return modulo.default;
}

export async function funcion(ruta, nombre) {
  const modulo = await cargar(ruta);
  if (typeof modulo[nombre] !== "function") {
    throw new Error(`No encuentro la función ${nombre} en ${ruta}: ¿le cambiaste el nombre o le falta el export?`);
  }
  return modulo[nombre];
}

// ------------------------------------------------------------
// Servidor falso de Estudio Prana (Fase 6): responde como tu API del Módulo 1,
// con los mismos mensajes de error { error: "..." }. Así las pruebas no necesitan tu API encendida.
// ------------------------------------------------------------
const API = "http://localhost:3000";

const CLASES = [
  { id: 1, nombre: "Hatha suave", instructora: "Lucía Ortiz", horario: "Lunes 7:00 a. m.", cupo: 15 },
  { id: 2, nombre: "Vinyasa", instructora: "Marcela Díaz", horario: "Martes 6:30 p. m.", cupo: 12 },
  { id: 3, nombre: "Yoga restaurativo", instructora: "Lucía Ortiz", horario: "Miércoles 7:00 p. m.", cupo: 10 },
  { id: 4, nombre: "Yoga para principiantes", instructora: "Sofía Rincón", horario: "Sábado 9:00 a. m.", cupo: 15 },
];

let servidor;

export function servidorFalso(opciones = {}) {
  servidor = {
    apagado: Boolean(opciones.apagado),
    llena: Boolean(opciones.llena),
    clases: structuredClone(CLASES),
    inscripciones: structuredClone(opciones.inscripciones || []),
    peticiones: [],
  };
  servidor.siguienteId = servidor.inscripciones.reduce((mayor, i) => Math.max(mayor, i.id), 0) + 1;
  return servidor;
}

servidorFalso();

function urlCompleta(config) {
  const url = config.url || "";
  if (/^https?:\/\//.test(url) || !config.baseURL) return url;
  return config.baseURL.replace(/\/+$/, "") + "/" + url.replace(/^\/+/, "");
}

function leerCuerpo(config) {
  if (typeof config.data !== "string") return config.data;
  try {
    return JSON.parse(config.data);
  } catch {
    return config.data;
  }
}

function responder(config, status, data) {
  const respuesta = { data: structuredClone(data), status, statusText: String(status), headers: {}, config, request: {} };
  if (status >= 400) {
    throw new AxiosError(`Request failed with status code ${status}`, "ERR_BAD_REQUEST", config, {}, respuesta);
  }
  return respuesta;
}

export async function manejarPeticion(config) {
  await new Promise((resolver) => setTimeout(resolver, 10));
  const metodo = (config.method || "get").toUpperCase();
  const url = urlCompleta(config);
  const cuerpo = leerCuerpo(config);
  servidor.peticiones.push({ metodo, url, cuerpo });

  if (servidor.apagado) throw new AxiosError("Network Error", "ERR_NETWORK", config, {});
  if (!url.startsWith(API)) return responder(config, 404, { error: `Esa dirección no es de tu API (${url}): ¿usaste el cliente con VITE_API_URL?` });
  const ruta = url.slice(API.length).split("?")[0].replace(/\/+$/, "");

  if (metodo === "GET" && ruta === "/api/clases") return responder(config, 200, servidor.clases);

  const unaClase = ruta.match(/^\/api\/clases\/([^/]+)$/);
  if (metodo === "GET" && unaClase) {
    const clase = servidor.clases.find((c) => String(c.id) === unaClase[1]);
    return clase ? responder(config, 200, clase) : responder(config, 404, { error: `No existe la clase con id ${unaClase[1]}` });
  }

  if (metodo === "GET" && ruta === "/api/inscripciones") return responder(config, 200, servidor.inscripciones);

  if (metodo === "POST" && ruta === "/api/inscripciones") {
    const clase = servidor.clases.find((c) => c.id === Number(cuerpo && cuerpo.claseId));
    if (!clase) return responder(config, 404, { error: `No existe la clase con id ${cuerpo && cuerpo.claseId}` });
    if (servidor.llena) {
      return responder(config, 409, { error: `La clase "${clase.nombre}" ya está llena (${clase.cupo} de ${clase.cupo} cupos)` });
    }
    const inscripcion = {
      id: servidor.siguienteId++,
      claseId: clase.id,
      alumnoNombre: cuerpo.alumnoNombre,
      alumnoCorreo: cuerpo.alumnoCorreo,
      estado: "PENDIENTE",
    };
    servidor.inscripciones.push(inscripcion);
    return responder(config, 201, inscripcion);
  }

  const unaInscripcion = ruta.match(/^\/api\/inscripciones\/([^/]+)$/);
  if (metodo === "PATCH" && unaInscripcion) {
    const inscripcion = servidor.inscripciones.find((i) => String(i.id) === unaInscripcion[1]);
    if (!inscripcion) return responder(config, 404, { error: `No existe la inscripción con id ${unaInscripcion[1]}` });
    inscripcion.estado = cuerpo && cuerpo.estado;
    return responder(config, 200, inscripcion);
  }

  return responder(config, 404, { error: `No existe la ruta ${metodo} ${ruta}` });
}
