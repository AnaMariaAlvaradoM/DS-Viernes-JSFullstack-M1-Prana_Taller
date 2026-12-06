// ============================================================
// Estudio Prana · API · Fase 1
// ============================================================
// Lee el enunciado completo en enunciados/fase-1.md
//
// Aquí construyes el servidor de Prana con Express:
//   GET /api/salud       → { "estado": "ok", "servicio": "prana-api" }
//   GET /api/clases      → el catálogo de clases del estudio
//   GET /api/clases/:id  → una clase, o 404 si no existe
//
// No cambies el puerto: los tests buscan tu servidor en el 3000.
// ============================================================

// Tu código aquí

import app from './app.js';

app.listen(3000, () => {
  console.log('Servidor corriendo en el puerto 3000');
});
