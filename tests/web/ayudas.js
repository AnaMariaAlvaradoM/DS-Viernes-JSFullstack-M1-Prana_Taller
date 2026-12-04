// Ayudas para las pruebas de la interfaz (carpeta web/). NO modifiques este archivo.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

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
