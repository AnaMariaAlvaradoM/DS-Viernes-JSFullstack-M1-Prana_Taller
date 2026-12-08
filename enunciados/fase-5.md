# Fase 5 · La interfaz de Estudio Prana

**Módulo 2** · Se publica: viernes 4 de diciembre · **Checkpoint:** domingo 13 de diciembre, 11:59 p. m. · Cierre del Módulo 2: viernes 22 de enero de 2027

> [!quote] 📧 Correo de la clienta
> **De:** Lucía Ortiz · Estudio Prana Yoga
> **Asunto:** Ya tenemos la API. Ahora, que la usen los alumnos
>
> Hola. La API funciona y ya no se pasan los cupos. Pero los alumnos no saben qué es Postman 😅.
>
> Necesitamos una página donde vean las clases: el nombre, la instructora, el horario y cuántos cupos quedan. Y si una clase ya está llena, que se note.

En esta fase haces lo mismo que hicimos en clase con Agendia: creas la interfaz en **React** con Vite y Tailwind, dividida en **componentes** que reciben los datos por **props**. Por ahora los datos son de prueba; en la Fase 6 llegan de tu API.

---

### 0 · Recibe la fase

1. Sigues en tu mismo fork y en tu mismo Pull Request: **no abras otro**.
2. En tu fork, **Sync fork → Update branch**. En tu computador: `git pull` y luego `npm install` en la raíz (llegan las herramientas de las pruebas de la interfaz).

Tu API del Módulo 1 se queda como está, en `src/`. La interfaz va en una carpeta nueva: **`web/`**.

> [!note] Dos notas
> Desde ahora tu PR tiene dos notas: **Nota X.X** (Módulo 1, la API) y **Nota M2 X.X** (Módulo 2, la interfaz). El Módulo 1 se sigue calificando hasta su cierre, el martes 12 de enero de 2027 a las 11:59 p. m. (plazo ampliado)
>>>>>>> main
---

### 1 · Crea el proyecto

Desde la **raíz** de tu repo:

```bash
npm create vite@latest web -- --template react
cd web
npm install
npm install tailwindcss @tailwindcss/vite
```

- En `web/vite.config.js` agrega el plugin `tailwindcss()` (de `@tailwindcss/vite`) junto a `react()`.
- Deja `web/src/index.css` solo con `@import "tailwindcss";`.
- Limpia la plantilla: borra el contador de ejemplo de `App.jsx` y `App.css`.

Para verla: desde `web/`, `npm run dev` y abre `http://localhost:5173`.

---

### 2 · El contrato (lo que revisan las pruebas)

| Archivo | Qué debe tener |
|---|---|
| `web/src/data/clases.js` | `export const clases = [...]` con **al menos 4 clases**, cada una con `id`, `nombre`, `instructora`, `horario` y `cupo`. Usa las de tu seed, y deja al menos una con `cupo: 0` para ver el mensaje de clase llena |
| `web/src/components/Encabezado.jsx` | Un `<h1>` con el texto **Estudio Prana** |
| `web/src/components/TarjetaClase.jsx` | Recibe la prop `clase` y muestra el nombre, la instructora, el horario y **Cupos: N**. Si `cupo` es 0, muestra **Clase llena** (y no "Cupos: 0") |
| `web/src/components/ListaClases.jsx` | Recibe la prop `clases` y pinta una `TarjetaClase` por clase con `.map` y `key` |
| `web/src/App.jsx` | Muestra el `Encabezado` y la `ListaClases` con las clases de `data/clases.js` |

- Cada componente con `export default`.
- En JSX se escribe `className`, no `class`.

---

### 3 · Prueba y sube

Desde la **raíz** del repo:

```bash
npm test -- F5
```

Cuando esté en verde, commit y `git push`: tu **Nota M2** se actualiza sola en tu mismo PR.
