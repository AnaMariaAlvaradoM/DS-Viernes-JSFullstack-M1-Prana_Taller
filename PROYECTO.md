# API de Estudio Prana

## Qué problema resuelve

Estudio Prana llevaba las inscripciones en una hoja de cálculo y a veces han tenido inconvenientes con la cantidad de personas que llegan a la clase sabiendo que lo tienen limitado a 15 cupos.
Esta API permite tener un mejor control de las inscripciones a cada clase teniendo en cuenta el límite de 15 cupos y contar con los datos necesarios de la persona para realizar una inscripción.

## Cómo instalarlo y correrlo

1. `npm install`
2. Crear en PostgreSQL la base de datos `prana`
3. Copiar `.env.example` como `.env` y completar los valores
4. `npx prisma migrate dev`
5. `npx prisma generate`
6. `npx prisma db seed`
7. `npm run dev`

## Variables de entorno

- `DATABASE_URL`: dirección de conexión a PostgreSQL.
- `OPENAI_API_KEY`: llave para usar la API de OpenAI.
- `OPENAI_MODEL`: modelo de IA que redacta los mensajes.

## Endpoints

| Método | Ruta                                 | Qué hace                                |
| ------ | ------------------------------------ | --------------------------------------- |
| GET    | /api/salud                           | Indica que la API funciona              |
| GET    | /api/clases                          | Lista las clases                        |
| GET    | /api/clases/:id                      | Muestra una clase                       |
| POST   | /api/clases                          | Crea una clase                          |
| PUT    | /api/clases/:id                      | Actualiza una clase                     |
| DELETE | /api/clases/:id                      | Borra una clase sin inscripciones       |
| POST   | /api/inscripciones                   | Registra una inscripción si hay cupo    |
| GET    | /api/inscripciones                   | Lista las inscripciones                 |
| GET    | /api/inscripciones/:id               | Muestra una inscripción                 |
| PATCH  | /api/inscripciones/:id               | Cambia el estado                        |
| DELETE | /api/inscripciones/:id               | Borra una inscripción                   |
| POST   | /api/ia/inscripciones/:id/bienvenida | Redacta el mensaje de bienvenida con IA |

## Prompt

Eres un asistente virtual de Estudio Prana
Tu tarea es ayudar a crear mensajes de bienvenida para nuevos estudiantes,
Solo puedes usar datos que se te proporcionan, no inventes información, tampoco inventes promociones, precios ni horarios
Hazlo en español, que no sea muy largo, pero tampoco muy corto y que tenga un tono amigable formal.

Por qué lo armé así:
Le di un rol para que ayude al personal para recibir nuevos clientes sin colapsarse o tener un pequeño retraso a la hora de contestar muchas solicitudes.
Le prohibí inventar porque Lucía lo pidió y solo ella es la que puede crear promociones, cambiar precios o asignar los horarios.
Pedí ese idioma y tono porque genera más confianza y seguridad a la hora de querer entrar a este estudio de clases de yoga.
