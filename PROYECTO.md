# Prana API

## Qué problema resuelve

Estudio Prana Yoga maneja un catálogo de clases con un cupo máximo de 15 colchonetas y las inscripciones de sus alumnos. Esta API guarda las clases correspondientes y las inscripciones en PostgreSQL, impide inscribir a más personas de las que caben en una sola clase y redacta con inteligencia artificial el mensaje de bienvenida que Lucía, la dueña, revisa antes de enviarse.

## Cómo instalarlo y correrlo

1. Clonar el repositorio y entrar a la carpeta del proyecto.
2. Instalar las dependencias:

```bash
npm install
```

3. Crear la base de datos `prana` en PostgreSQL y copiar `.env.example` como `.env` con los valores propios (ver la sección de variables).
4. Crear las tablas, generar el cliente de Prisma y cargar las clases iniciales:

```bash
npx prisma migrate dev
npx prisma generate
npx prisma db seed
```

5. Encender el servidor en `http://localhost:3000`:

```bash
npm run dev
```

## Variables de entorno

| Variable | Para qué sirve |
| --- | --- |
| `DATABASE_URL` | Dirección de conexión a PostgreSQL: usuario, contraseña, servidor, puerto y nombre de la base (`prana`). |
| `OPENAI_API_KEY` | Llave de la API de OpenAI con la que se redactan los mensajes de bienvenida. Va solo en `.env`, nunca en el código. |
| `OPENAI_MODEL` | Modelo de OpenAI que se usa. Si no se define, se usa `gpt-6-luna`. |

## Endpoints

| Método | Ruta | Qué hace |
| --- | --- | --- |
| GET | `/api/salud` | Confirma que la API está encendida. |
| GET | `/api/clases` | Lista todas las clases. |
| GET | `/api/clases/:id` | Muestra una clase (404 si no existe). |
| POST | `/api/clases` | Crea una clase (400 si faltan datos o el cupo no está entre 1 y 15). |
| PUT | `/api/clases/:id` | Actualiza una clase. |
| DELETE | `/api/clases/:id` | Elimina una clase (409 si ya tiene inscripciones). |
| POST | `/api/inscripciones` | Inscribe a un alumno en una clase (409 si la clase está llena). |
| GET | `/api/inscripciones` | Lista todas las inscripciones. |
| GET | `/api/inscripciones/:id` | Muestra una inscripción (404 si no existe). |
| PATCH | `/api/inscripciones/:id` | Cambia el estado: PENDIENTE, CONFIRMADA, CANCELADA o ASISTIO. |
| DELETE | `/api/inscripciones/:id` | Elimina una inscripción. |
| POST | `/api/ia/inscripciones/:id/bienvenida` | Redacta con IA el mensaje de bienvenida de una inscripción (409 si está cancelada, 503 si la IA no responde). |

## Prompt

Instrucciones que recibe la IA, tal cual están en `src/services/ia.service.js`:

```text
Rol: eres el asistente de recepción de Estudio Prana Yoga y redactas mensajes para Lucía, la dueña del estudio.
Tarea: escribe el mensaje de bienvenida para un alumno que acaba de inscribirse en una clase.
Límites: usa solo los datos que te entrego (alumno, clase, instructora y horario). No inventes precios, promociones, descuentos ni horarios distintos.
Formato: en español, con tono cálido y cercano (tutea al alumno), de 2 a 3 frases, con uno o dos emojis como máximo, y firma "Lucía, Estudio Prana".
```

Los datos (alumno, clase, instructora y horario) van aparte, en el `input`, y salen de la base de datos.

Por qué lo armé así:

- **Rol:** el mensaje lo envía Lucía, así que la IA escribe como su asistente y firma con su nombre.
- **Tarea:** una sola tarea concreta, para que no se desvíe.
- **Límites:** Lucía pidió que no invente promociones ni horarios, entonces lo prohibí. Por eso la IA solo usa los datos de la base.
- **Formato:** tono cálido y mensaje corto, con uno o dos emojis, porque es una bienvenida que se lee rápido en el celular.

Si la IA falla, rechaza la llave o devuelve un texto vacío, la API responde 503 y el resto de los endpoints sigue funcionando. Si la inscripción está cancelada, responde 409 sin gastar una llamada a la IA.
