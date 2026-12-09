# Estudio Prana API

## ¿Qué problema resuelve?

Estudio Prana es un estudio de yoga donde los alumnos se inscriben en clases con diferentes profesores. A veces se cruzan los horarios, se supera el cupo de una clase o toca escribir manualmente cada mensaje de bienvenida.

Esta API busca ayudar a organizar las clases y las inscripciones, y a generar mensajes de bienvenida con los datos de cada alumno.

## Instalación y ejecución

Necesitas tener el framework de Node.js instalado. Desde la carpeta del proyecto, se ejecuta:

```bash
npm install
```

Luego, crea un archivo `.env` con las variables de entorno necesarias y configura la conexión a la base de datos. Luego, aplica las migraciones de Prisma con el siguiente comando:

```bash
npx prisma migrate dev
```

Para iniciar el servidor en modo de desarrollo:

```bash
npm run dev
```

## Variables de entorno

En el archivo `.env` se configuran la conexión a la base de datos y el acceso a Gemini. Reemplaza estos ejemplos con tus propios valores y no publiques las claves reales.

```env
DATABASE_URL="tu_url_de_conexion_a_la_base_de_datos"
GEMINI_API_KEY="tu_clave_de_gemini"
GEMINI_MODEL="nombre_del_modelo"
```

- `DATABASE_URL` contiene la dirección para conectarse a la base de datos. Puede incluir el usuario, la contraseña, el servidor y el puerto.
- `GEMINI_API_KEY` es la clave que permite usar Gemini desde la aplicación.
- `GEMINI_MODEL` indica qué modelo de Gemini se va a utilizar.

## Endpoints

Estas son las rutas base registradas en la aplicación:

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/api/salud` | Comprueba que la API esté activa. |
| Según el router | `/api/clases` | Incluye las operaciones de clases definidas en `clases.routes.js`. |
| Según el router | `/api/inscripciones` | Incluye las operaciones de inscripción definidas en `inscripciones.routes.js`. |
| Según el router | `/api/ia/inscripciones` | Incluye las operaciones de IA relacionadas con las inscripciones, definidas en `ia.routes.js`. |

Las rutas específicas y sus métodos se pueden consultar en los archivos de `src/routes`.

## Prompt del mensaje de bienvenida

Estas son las instrucciones que recibe Gemini:

> Eres el asistente de recepción de Estudio Prana Yoga, un espacio de bienestar y yoga con cupo limitado a 15 colchonetas por sesión.  
> Tu tarea es redactar el borrador del mensaje de bienvenida para un alumno recién inscrito, confirmando su nombre, el nombre de la clase, la instructora asignada y el horario.  
> Usa estrictamente los datos que te entregan. No inventes promociones, precios, disponibilidad de cupos ni horarios.  
> Formato: máximo 3 frases, tono cercano, amable y sereno, tuteando y con un solo emoji.  
> Termina invitándolo a llegar 10 minutos antes para acomodarse en su colchoneta.

El prompt indica qué información debe incluir el mensaje y cómo debe sonar. También le pide a Gemini usar solo los datos de la inscripción para evitar que invente detalles.