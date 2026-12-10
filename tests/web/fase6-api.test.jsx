// Fase 6 · La interfaz habla con la API (carpeta web/)
// Tu API de verdad no se usa aquí: responde un servidor falso con el mismo contrato (tests/web/ayudas.js)
import { expect, test } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { archivosDe, cargar, codigoSinComentarios, componente, existe, funcion, leer, servidorFalso } from "./ayudas.js";

const API = "http://localhost:3000";
const ANA = { id: 1, claseId: 2, alumnoNombre: "Ana Gómez", alumnoCorreo: "ana@correo.co", estado: "PENDIENTE" };

async function abrir(ruta) {
  const App = await componente("web/src/App.jsx");
  render(<MemoryRouter initialEntries={[ruta]}><App /></MemoryRouter>);
}

async function verTexto(texto, mensaje) {
  await waitFor(() => expect(screen.queryByText(texto), mensaje).not.toBeNull(), { timeout: 2000 });
}

const pedidosA = (servidor, url) => servidor.peticiones.filter((p) => p.metodo === "GET" && p.url === url).length;

test("el cliente de axios usa VITE_API_URL y existe web/.env.example", async () => {
  const { default: cliente } = await cargar("web/src/api/cliente.js");
  expect(cliente && cliente.defaults, "web/src/api/cliente.js debería tener export default con el cliente de axios.create(...)").toBeTruthy();
  expect(cliente.defaults.baseURL, "El cliente debería usar baseURL: import.meta.env.VITE_API_URL").toBe(API);
  expect(existe("web/.env.example"), "Crea web/.env.example con la línea VITE_API_URL=http://localhost:3000").toBe(true);
  expect(leer("web/.env.example"), "web/.env.example debería tener la variable VITE_API_URL").toMatch(/VITE_API_URL\s*=/);
});

test("listarClases y obtenerClase piden las clases a la API", async () => {
  const servidor = servidorFalso();
  const ruta = "web/src/services/clases.service.js";
  const listarClases = await funcion(ruta, "listarClases");
  const obtenerClase = await funcion(ruta, "obtenerClase");
  const clases = await listarClases();
  expect(servidor.peticiones[0], `listarClases() debería hacer GET ${API}/api/clases`).toMatchObject({ metodo: "GET", url: `${API}/api/clases` });
  expect(Array.isArray(clases) && clases.length, "listarClases() debería retornar el arreglo de clases (respuesta.data)").toBe(4);
  const clase = await obtenerClase(3);
  expect(servidor.peticiones[1], `obtenerClase(3) debería hacer GET ${API}/api/clases/3`).toMatchObject({ metodo: "GET", url: `${API}/api/clases/3` });
  expect(clase && clase.nombre, "obtenerClase(3) debería retornar la clase (respuesta.data)").toBe("Yoga restaurativo");
});

test("crearInscripcion, listarInscripciones y cancelarInscripcion hablan con /api/inscripciones", async () => {
  const servidor = servidorFalso();
  const ruta = "web/src/services/inscripciones.service.js";
  const crearInscripcion = await funcion(ruta, "crearInscripcion");
  const listarInscripciones = await funcion(ruta, "listarInscripciones");
  const cancelarInscripcion = await funcion(ruta, "cancelarInscripcion");
  const datos = { claseId: 1, alumnoNombre: "Ana Gómez", alumnoCorreo: "ana@correo.co" };
  const creada = await crearInscripcion(datos);
  expect(servidor.peticiones[0], `crearInscripcion(datos) debería hacer POST ${API}/api/inscripciones con los datos`).toMatchObject({ metodo: "POST", url: `${API}/api/inscripciones`, cuerpo: datos });
  expect(creada && creada.estado, "crearInscripcion debería retornar la inscripción creada (respuesta.data)").toBe("PENDIENTE");
  const lista = await listarInscripciones();
  expect(servidor.peticiones[1], `listarInscripciones() debería hacer GET ${API}/api/inscripciones`).toMatchObject({ metodo: "GET", url: `${API}/api/inscripciones` });
  expect(Array.isArray(lista) && lista.length, "listarInscripciones() debería retornar el arreglo de inscripciones").toBe(1);
  const cancelada = await cancelarInscripcion(creada.id);
  expect(servidor.peticiones[2], `cancelarInscripcion(id) debería hacer PATCH ${API}/api/inscripciones/${creada.id} con { estado: "CANCELADA" }`).toMatchObject({ metodo: "PATCH", url: `${API}/api/inscripciones/${creada.id}`, cuerpo: { estado: "CANCELADA" } });
  expect(cancelada && cancelada.estado, "cancelarInscripcion debería retornar la inscripción actualizada").toBe("CANCELADA");
});

test("la ruta / muestra la página de inicio con el menú", async () => {
  servidorFalso();
  await abrir("/");
  await verTexto("Tu práctica empieza aquí", 'En "/" debería verse el título "Tu práctica empieza aquí"');
  const clases = screen.queryByRole("link", { name: "Clases" });
  const mias = screen.queryByRole("link", { name: "Mis inscripciones" });
  expect(clases && clases.getAttribute("href"), 'El encabezado debería tener un enlace "Clases" a /clases').toBe("/clases");
  expect(mias && mias.getAttribute("href"), 'El encabezado debería tener un enlace "Mis inscripciones" a /inscripciones').toBe("/inscripciones");
});

test("la ruta /clases muestra Cargando y luego las clases de la API", async () => {
  const servidor = servidorFalso();
  await abrir("/clases");
  expect(screen.queryByText("Cargando clases..."), 'Mientras llega la respuesta debería verse "Cargando clases..."').not.toBeNull();
  await verTexto("Yoga para principiantes", "En /clases deberían verse las 4 clases que responde la API (falta Yoga para principiantes)");
  expect(screen.queryByText("Vinyasa"), "En /clases debería verse la clase Vinyasa de la API").not.toBeNull();
  expect(screen.queryByRole("heading", { name: "Nuestras clases" }), 'En /clases debería verse el título "Nuestras clases"').not.toBeNull();
  await new Promise((resolver) => setTimeout(resolver, 300));
  expect(pedidosA(servidor, `${API}/api/clases`), "La página pide las clases una y otra vez: al useEffect le falta el arreglo de dependencias []").toBeLessThanOrEqual(2);
});

test("si la API está apagada, /clases muestra el mensaje de conexión", async () => {
  servidorFalso({ apagado: true });
  await abrir("/clases");
  await verTexto("No pudimos conectar con Estudio Prana. Intenta más tarde.", 'Con la API apagada debería verse "No pudimos conectar con Estudio Prana. Intenta más tarde."');
});

test("el enlace Ver clase de una tarjeta lleva a su detalle", async () => {
  servidorFalso();
  await abrir("/clases");
  await waitFor(() => expect(screen.queryAllByRole("link", { name: "Ver clase" }).length, 'Cada tarjeta debería tener un enlace "Ver clase"').toBe(4), { timeout: 2000 });
  expect(screen.getAllByRole("link", { name: "Ver clase" })[1].getAttribute("href"), "El enlace Ver clase de Vinyasa debería llevar a /clases/2").toBe("/clases/2");
  await userEvent.click(screen.getAllByRole("link", { name: "Ver clase" })[1]);
  await waitFor(() => expect(screen.queryByRole("heading", { name: "Vinyasa" }), "Al tocar Ver clase de Vinyasa debería abrirse su detalle").not.toBeNull(), { timeout: 2000 });
});

test("el detalle muestra Cargando y luego la clase de la API", async () => {
  const servidor = servidorFalso();
  await abrir("/clases/3");
  expect(screen.queryByText("Cargando clase..."), 'Mientras llega la clase debería verse "Cargando clase..."').not.toBeNull();
  await waitFor(() => expect(screen.queryByRole("heading", { name: "Yoga restaurativo" }), "En /clases/3 el título debería ser el nombre de la clase (Yoga restaurativo)").not.toBeNull(), { timeout: 2000 });
  expect(screen.queryByText(/Miércoles 7:00 p\. m\./), "El detalle debería mostrar el horario de la clase").not.toBeNull();
  await new Promise((resolver) => setTimeout(resolver, 300));
  expect(pedidosA(servidor, `${API}/api/clases/3`), "El detalle pide la clase una y otra vez: al useEffect le falta el arreglo de dependencias [id]").toBeLessThanOrEqual(2);
});

test("una clase que no existe muestra el mensaje de la API", async () => {
  servidorFalso();
  await abrir("/clases/99");
  await verTexto("No existe la clase con id 99", 'En /clases/99 debería verse el mensaje de la API: "No existe la clase con id 99" (usa error.response.data.error)');
});

test("inscribirse desde el detalle envía los datos y confirma", async () => {
  const servidor = servidorFalso();
  await abrir("/clases/1");
  await waitFor(() => expect(screen.queryByLabelText("Tu nombre"), "En /clases/1 debería verse el formulario de inscripción (FormularioInscripcion)").not.toBeNull(), { timeout: 2000 });
  await userEvent.type(screen.getByLabelText("Tu nombre"), "Ana Gómez");
  await userEvent.type(screen.getByLabelText("Tu correo"), "ana@correo.co");
  await userEvent.click(screen.getByRole("button", { name: "Inscribirme" }));
  await verTexto("¡Listo! Tu inscripción quedó registrada.", 'Después de inscribirse debería verse "¡Listo! Tu inscripción quedó registrada."');
  const post = servidor.peticiones.find((p) => p.metodo === "POST");
  expect(post && post.cuerpo, "La inscripción debería enviarse con claseId (número), alumnoNombre y alumnoCorreo").toEqual({ claseId: 1, alumnoNombre: "Ana Gómez", alumnoCorreo: "ana@correo.co" });
});

test("si la clase está llena, el detalle muestra el mensaje 409 de la API", async () => {
  servidorFalso({ llena: true });
  await abrir("/clases/1");
  await waitFor(() => expect(screen.queryByLabelText("Tu nombre"), "En /clases/1 debería verse el formulario de inscripción").not.toBeNull(), { timeout: 2000 });
  await userEvent.type(screen.getByLabelText("Tu nombre"), "Ana Gómez");
  await userEvent.type(screen.getByLabelText("Tu correo"), "ana@correo.co");
  await userEvent.click(screen.getByRole("button", { name: "Inscribirme" }));
  await verTexto('La clase "Hatha suave" ya está llena (15 de 15 cupos)', "Si la API responde 409 debería verse su mensaje (error.response.data.error)");
});

test("Mis inscripciones lista y cancela con PATCH", async () => {
  const servidor = servidorFalso({ inscripciones: [ANA] });
  await abrir("/inscripciones");
  expect(screen.queryByText("Cargando inscripciones..."), 'Mientras llegan las inscripciones debería verse "Cargando inscripciones..."').not.toBeNull();
  await verTexto("Ana Gómez · PENDIENTE", 'En /inscripciones debería verse "Ana Gómez · PENDIENTE"');
  expect(screen.queryByRole("heading", { name: "Mis inscripciones" }), 'En /inscripciones debería verse el título "Mis inscripciones"').not.toBeNull();
  await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));
  await verTexto("Ana Gómez · CANCELADA", 'Al tocar Cancelar debería verse "Ana Gómez · CANCELADA" (usa la inscripción que responde la API)');
  const patch = servidor.peticiones.find((p) => p.metodo === "PATCH");
  expect(patch && patch.cuerpo, 'Cancelar debería enviar PATCH con { estado: "CANCELADA" }').toEqual({ estado: "CANCELADA" });
  expect(screen.queryByRole("button", { name: "Cancelar" }), "Una inscripción cancelada ya no debería mostrar el botón Cancelar").toBeNull();
});

test("una ruta que no existe muestra Página no encontrada", async () => {
  servidorFalso();
  await abrir("/esta-ruta-no-existe");
  await verTexto("Página no encontrada", 'En una ruta que no existe debería verse "Página no encontrada"');
});

test("BrowserRouter va en main.jsx y ninguna página ni componente importa axios", () => {
  expect(codigoSinComentarios("web/src/main.jsx"), "main.jsx debería envolver <App /> con <BrowserRouter>").toMatch(/<BrowserRouter>/);
  expect(codigoSinComentarios("web/src/App.jsx"), "App.jsx no debería tener BrowserRouter: ya está en main.jsx").not.toMatch(/BrowserRouter/);
  const conAxios = [...archivosDe("web/src/pages", ".jsx"), ...archivosDe("web/src/components", ".jsx")]
    .filter((archivo) => /from\s+["']axios["']/.test(codigoSinComentarios(archivo)));
  expect(conAxios, "Las páginas y componentes no importan axios: las peticiones van en web/src/services/").toEqual([]);
});
