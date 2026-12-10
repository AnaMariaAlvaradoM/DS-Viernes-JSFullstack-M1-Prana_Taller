// Fase 6 · CORS: tu API deja que la interfaz de Vite (http://localhost:5173) lea sus respuestas
import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { encenderServidor, apagarServidor, pedir } from "./servidor.js";

const VITE = "http://localhost:5173";

before(encenderServidor);
after(apagarServidor);

// Hace la petición con el encabezado Origin, como la haría el navegador desde otra página
async function desde(origen, ruta, opciones = {}) {
  await pedir("/api/salud");
  const respuesta = await fetch(`http://localhost:3000${ruta}`, {
    method: opciones.metodo || "GET",
    headers: { Origin: origen, ...(opciones.encabezados || {}) },
    signal: AbortSignal.timeout(3000),
  });
  return {
    status: respuesta.status,
    permitido: respuesta.headers.get("access-control-allow-origin"),
    metodos: respuesta.headers.get("access-control-allow-methods") || "",
  };
}

test("la API permite el origen de Vite (http://localhost:5173)", async () => {
  const r = await desde(VITE, "/api/salud");
  assert.equal(
    r.permitido,
    VITE,
    `La respuesta debería traer Access-Control-Allow-Origin: ${VITE} (trae ${r.permitido}): ¿agregaste app.use(cors({ origin: '${VITE}' })) en src/app.js?`,
  );
});

test("la API responde la verificación previa de un PATCH desde Vite", async () => {
  const r = await desde(VITE, "/api/inscripciones/1", {
    metodo: "OPTIONS",
    encabezados: { "Access-Control-Request-Method": "PATCH", "Access-Control-Request-Headers": "content-type" },
  });
  assert.ok(r.status === 204 || r.status === 200, `El OPTIONS de verificación previa debería responder 204 (respondió ${r.status}): el middleware cors va antes de las rutas`);
  assert.equal(r.permitido, VITE, "La verificación previa debería permitir el origen de Vite");
  assert.match(r.metodos, /PATCH/, "La verificación previa debería permitir el método PATCH (Cancelar lo usa)");
});

test("la API no le abre la puerta a cualquier sitio", async () => {
  const r = await desde("http://otro-sitio.com", "/api/salud");
  assert.notEqual(r.permitido, "*", "No uses cors() sin opciones: eso deja que cualquier sitio lea tu API. Usa cors({ origin: 'http://localhost:5173' })");
  assert.notEqual(r.permitido, "http://otro-sitio.com", "Tu API no debería permitir un origen distinto al de Vite");
});
