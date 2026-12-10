# Fase 6 · La interfaz habla con la API

**Módulo 2** · Se publica: viernes 11 de diciembre · **Checkpoint:** domingo 20 de diciembre, 11:59 p. m. · Cierre del Módulo 2: viernes 22 de enero de 2027

> [!quote] 📧 Correo de la clienta
> **De:** Lucía Ortiz · Estudio Prana Yoga
> **Asunto:** La página muestra cupos que ya no existen
>
> Hola. Ayer cambié el cupo de Yoga restaurativo en el sistema y la página seguía mostrando el viejo 😅.
>
> Necesito que la página muestre lo que está en el sistema, que cada clase tenga su propio enlace para mandarlo por WhatsApp, que los alumnos se inscriban desde ahí y que puedan ver y cancelar sus inscripciones. Y si algo falla, que la página lo diga, no que se quede en blanco.

En esta fase haces lo mismo que hicimos en clase con Agendia: rutas con **React Router**, datos de tu API con **Axios** dentro de `useEffect`, y mensajes de **carga** y **error**. También le abres la puerta a tu interfaz en la API con **CORS**.

---

### 0 · Recibe la fase

1. Sigues en tu mismo fork y en tu mismo Pull Request: **no abras otro**.
2. En tu fork, **Sync fork → Update branch**. En tu computador, en la raíz: `git pull` y luego `npm install` (llegan `cors` y las herramientas de las pruebas nuevas).
3. En `web/`: `npm install react-router axios`.

---

### 1 · La API deja entrar a la interfaz (CORS)

En `src/app.js` de tu API, igual que en `agendia-api`:

- `import cors from 'cors';` arriba.
- `app.use(cors({ origin: 'http://localhost:5173' }));` justo después de `const app = express();`, antes de las rutas.

Solo el origen de Vite: **no** uses `cors()` sin opciones.

---

### 2 · La configuración de `web/`

| Archivo | Qué debe tener |
|---|---|
| `web/.env.local` | `VITE_API_URL=http://localhost:3000` (no se sube: el `.gitignore` de Vite ignora `*.local`) |
| `web/.env.example` | La misma línea. Este sí se sube |
| `web/src/api/cliente.js` | `export default` de `axios.create({ baseURL: import.meta.env.VITE_API_URL })` |
| `web/src/main.jsx` | `<BrowserRouter>` envolviendo a `<App />` (no en `App.jsx`) |

---

### 3 · Los services y los errores

| Archivo | Funciones (con `export`) | Qué hacen |
|---|---|---|
| `web/src/services/clases.service.js` | `listarClases()` · `obtenerClase(id)` | `GET /api/clases` · `GET /api/clases/:id` |
| `web/src/services/inscripciones.service.js` | `crearInscripcion(datos)` · `listarInscripciones()` · `cancelarInscripcion(id)` | `POST /api/inscripciones` · `GET /api/inscripciones` · `PATCH /api/inscripciones/:id` con `{ estado: "CANCELADA" }` |
| `web/src/utils/errores.js` | `mensajeDeError(error)` | Si `error.response` existe, devuelve `error.response.data.error`; si no, `No pudimos conectar con Estudio Prana. Intenta más tarde.` |

Cada función usa el `cliente` y devuelve `respuesta.data`. Ninguna página ni componente importa `axios`: las peticiones viven en `services/`.

---

### 4 · Las rutas (lo que revisan las pruebas)

| Dirección | Qué se ve |
|---|---|
| `/` | Un título **Tu práctica empieza aquí** |
| `/clases` | Mientras carga: **Cargando clases...** · Después: el título **Nuestras clases** y tu `ListaClases` con las clases de la API |
| `/clases/:id` | Mientras carga: **Cargando clase...** · Después: un título con el nombre de la clase, su horario y el `FormularioInscripcion` (ver abajo). Si la API responde un error (por ejemplo, `/clases/99`), su mensaje: **No existe la clase con id 99** |
| `/inscripciones` | Mientras carga: **Cargando inscripciones...** · Después: el título **Mis inscripciones** y, por cada inscripción, el texto **{alumnoNombre} · {estado}** (por ejemplo, `Ana Gómez · PENDIENTE`) con un botón **Cancelar** si no está cancelada |
| cualquier otra | **Página no encontrada** |

Y además:

- El `Encabezado` tiene un menú con dos enlaces (`NavLink`): **Clases** (`/clases`) y **Mis inscripciones** (`/inscripciones`).
- `TarjetaClase` tiene un enlace **Ver clase** a `/clases/:id`.
- Si la API está apagada, cualquier página muestra **No pudimos conectar con Estudio Prana. Intenta más tarde.**
- Cada página usa `useEffect` con su arreglo de dependencias (`[]` o `[id]`): sin él, la página pide los datos sin parar y la prueba lo detecta.
- **Cancelar** funciona como **Confirmar** en Agendia: llama `cancelarInscripcion(id)` y reemplaza en la lista la inscripción que responde la API.
- No borres `web/src/data/clases.js`: la prueba de la Fase 5 lo sigue revisando.

---

### 5 · El formulario de inscripción (te lo damos listo)

Los formularios se explican en la Clase 3. Copia este componente tal cual en `web/src/components/FormularioInscripcion.jsx`:

```jsx
import { useState } from "react";

export default function FormularioInscripcion({ onInscribir }) {
  const [alumnoNombre, setAlumnoNombre] = useState("");
  const [alumnoCorreo, setAlumnoCorreo] = useState("");

  function enviar(evento) {
    evento.preventDefault();
    onInscribir({ alumnoNombre, alumnoCorreo });
  }

  return (
    <form onSubmit={enviar} className="mt-6 flex flex-col gap-3 rounded-lg bg-white p-4">
      <label className="flex flex-col gap-1">
        Tu nombre
        <input value={alumnoNombre} onChange={(e) => setAlumnoNombre(e.target.value)} className="rounded border p-2" />
      </label>
      <label className="flex flex-col gap-1">
        Tu correo
        <input type="email" value={alumnoCorreo} onChange={(e) => setAlumnoCorreo(e.target.value)} className="rounded border p-2" />
      </label>
      <button type="submit" className="rounded bg-teal-700 px-4 py-2 text-white">Inscribirme</button>
    </form>
  );
}
```

Lo que haces tú, en la página del detalle:

1. Pásale una función por la prop `onInscribir`. Recibe `{ alumnoNombre, alumnoCorreo }`.
2. Esa función llama `crearInscripcion({ claseId: clase.id, ...datos })` (`claseId` como **número**).
3. Si sale bien, muestra **¡Listo! Tu inscripción quedó registrada.**
4. Si la API responde un error (por ejemplo, el 409 de clase llena), muestra su mensaje con `mensajeDeError`.

---

### 6 · Prueba y sube

Desde la **raíz** del repo, **con tu API apagada** (la prueba de CORS la enciende sola; las de la interfaz usan un servidor falso):

```bash
npm test -- F6
```

Para verla de verdad: tu API encendida (`npm run dev` en la raíz) y, en otra terminal, `npm run dev` en `web/`. Abre `http://localhost:5173/clases`.

Cuando esté en verde, commit y `git push`: tu **Nota M2** se actualiza sola en tu mismo PR.
