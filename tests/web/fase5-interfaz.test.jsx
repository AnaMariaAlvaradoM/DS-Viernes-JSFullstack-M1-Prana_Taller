// Fase 5 · La interfaz de Estudio Prana (carpeta web/)
import { expect, test } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { archivosDe, cargar, codigoSinComentarios, componente, leer, servidorFalso } from "./ayudas.js";

// Desde la Fase 6 los componentes pueden tener enlaces: por eso se pintan dentro de un router de prueba.
const conRouter = (elemento, ruta = "/") => render(<MemoryRouter initialEntries={[ruta]}>{elemento}</MemoryRouter>);

const HATHA = { id: 1, nombre: "Hatha suave", instructora: "Lucía Ortiz", horario: "Lunes 7:00 a. m.", cupo: 15 };
const LLENA = { id: 9, nombre: "Vinyasa", instructora: "Marcela Díaz", horario: "Martes 6:30 p. m.", cupo: 0 };

test("web/ es un proyecto de Vite con React", () => {
  const paquete = JSON.parse(leer("web/package.json"));
  const todas = { ...paquete.dependencies, ...paquete.devDependencies };
  expect(Boolean(todas.react), "web/package.json debería tener react: crea el proyecto con npm create vite@latest web -- --template react").toBe(true);
  expect(Boolean(todas.vite), "web/package.json debería tener vite").toBe(true);
  expect(leer("web/index.html"), "web/index.html debería cargar src/main.jsx").toMatch(/src\/main\.jsx/);
  leer("web/src/main.jsx");
});

test("Tailwind está instalado con el plugin de Vite", () => {
  expect(codigoSinComentarios("web/vite.config.js"), "web/vite.config.js debería usar el plugin tailwindcss() de @tailwindcss/vite").toMatch(/tailwindcss\s*\(\s*\)/);
  expect(leer("web/src/index.css"), 'web/src/index.css debería tener @import "tailwindcss";').toMatch(/@import\s+["']tailwindcss["']/);
});

test("data/clases.js exporta al menos 4 clases con id, nombre, instructora, horario y cupo", async () => {
  const { clases } = await cargar("web/src/data/clases.js");
  expect(Array.isArray(clases), "web/src/data/clases.js debería exportar const clases = [...] (export nombrado)").toBe(true);
  expect(clases.length, "Debería haber al menos 4 clases de prueba").toBeGreaterThanOrEqual(4);
  for (const clase of clases) {
    for (const campo of ["id", "nombre", "instructora", "horario", "cupo"]) {
      expect(clase[campo] !== undefined, `Cada clase debería tener el campo ${campo}`).toBe(true);
    }
  }
});

test("Encabezado muestra el título Estudio Prana", async () => {
  const Encabezado = await componente("web/src/components/Encabezado.jsx");
  conRouter(<Encabezado />);
  expect(screen.queryByRole("heading", { level: 1, name: "Estudio Prana" }), 'Encabezado debería tener un <h1> con el texto "Estudio Prana"').not.toBeNull();
});

test("TarjetaClase muestra nombre, instructora, horario y cupos", async () => {
  const TarjetaClase = await componente("web/src/components/TarjetaClase.jsx");
  conRouter(<TarjetaClase clase={HATHA} />);
  expect(screen.queryByText("Hatha suave"), "La tarjeta debería mostrar el nombre de la clase (prop clase)").not.toBeNull();
  expect(screen.queryByText(/Lucía Ortiz/), "La tarjeta debería mostrar la instructora").not.toBeNull();
  expect(screen.queryByText(/Lunes 7:00 a\. m\./), "La tarjeta debería mostrar el horario").not.toBeNull();
  expect(screen.queryByText("Cupos: 15"), 'La tarjeta debería mostrar "Cupos: 15"').not.toBeNull();
});

test("TarjetaClase con cupo 0 muestra Clase llena", async () => {
  const TarjetaClase = await componente("web/src/components/TarjetaClase.jsx");
  conRouter(<TarjetaClase clase={LLENA} />);
  expect(screen.queryByText("Clase llena"), 'Si el cupo es 0, la tarjeta debería decir "Clase llena"').not.toBeNull();
  expect(screen.queryByText("Cupos: 0"), 'Si el cupo es 0, no debería decir "Cupos: 0"').toBeNull();
});

test("ListaClases pinta una tarjeta por clase", async () => {
  const ListaClases = await componente("web/src/components/ListaClases.jsx");
  conRouter(<ListaClases clases={[HATHA, LLENA]} />);
  expect(screen.queryByText("Hatha suave"), "ListaClases debería pintar la clase Hatha suave (prop clases)").not.toBeNull();
  expect(screen.queryByText("Vinyasa"), "ListaClases debería pintar la clase Vinyasa").not.toBeNull();
  expect(codigoSinComentarios("web/src/components/ListaClases.jsx"), "ListaClases debería usar .map y TarjetaClase con key").toMatch(/\.map\s*\([\s\S]*<TarjetaClase[\s\S]*key=/);
});

test("App muestra el encabezado y las clases de data/clases.js", async () => {
  const App = await componente("web/src/App.jsx");
  const { clases } = await cargar("web/src/data/clases.js");
  servidorFalso();
  // En la Fase 5 App pinta la lista directamente; desde la Fase 6, la lista vive en /clases y llega de la API
  conRouter(<App />, "/clases");
  expect(screen.queryByRole("heading", { level: 1, name: "Estudio Prana" }), "App debería mostrar el Encabezado").not.toBeNull();
  await waitFor(
    () => expect(screen.queryByText(clases[0].nombre) || screen.queryByText("Hatha suave"), `App debería mostrar la lista de clases (por ejemplo, "${clases[0].nombre}")`).not.toBeNull(),
    { timeout: 2000 },
  );
});

test("los componentes viven en web/src/components y usan className (no class)", () => {
  const componentes = archivosDe("web/src/components", ".jsx");
  expect(componentes.length, "Crea tus componentes en web/src/components/").toBeGreaterThanOrEqual(3);
  const conClass = [...componentes, "web/src/App.jsx"].filter((archivo) => /<\w+[^>]*\sclass=/.test(codigoSinComentarios(archivo)));
  expect(conClass, "En JSX se escribe className, no class").toEqual([]);
});
