// Adaptador JavaScript (node:test para la API y Vitest para la interfaz en web/): corre los tests de cada
// ejercicio y calcula la nota (0.0 a 5.0) de cada módulo. La lista de ejercicios sale de .github/calificacion.json
// Uso local:   npm test          → los módulos abiertos (los que todavía cuentan para la nota)
//              npm test -- 03    → solo el ejercicio 03
//              npm test -- F5    → solo la Fase 5
//              npm test -- M1    → todo el Módulo 1 (solo para mirar)
// En GitHub Actions además genera resultado.json y el resumen del run.
// Los tests encienden tu servidor (src/index.js) en el puerto 3000: apágalo antes de correr npm test.

const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const RAIZ = path.join(__dirname, "..");
const CONFIG = JSON.parse(fs.readFileSync(path.join(RAIZ, ".github", "calificacion.json"), "utf8"));
const TIEMPO_MAXIMO_MS = 30000;
const TIEMPO_POR_TEST_MS = 12000;
const MAX_FALLOS_EN_CONSOLA = 2;
const EN_GITHUB = process.env.GITHUB_ACTIONS === "true";
const VITEST = path.join(RAIZ, "node_modules", "vitest", "vitest.mjs");
const MODULOS = CONFIG.modulos && CONFIG.modulos.length ? CONFIG.modulos : [{ numero: 1, nombre: "Taller", fechaLimite: CONFIG.fechaLimite }];
const moduloDe = (ejercicio) => ejercicio.modulo || 1;
const nombreModulo = (numero) => (MODULOS.find((m) => m.numero === numero) || {}).nombre || `Módulo ${numero}`;
const abierto = (m) => !m.fechaLimite || new Date() <= new Date(m.fechaLimite);

function nombresDeTests(rutaTest) {
  const codigo = fs.readFileSync(rutaTest, "utf8");
  return [...codigo.matchAll(/^test\((["'`])(.+?)\1,/gm)].map((m) => m[2]);
}

// Interfaz (web/): Vitest con jsdom, una corrida por archivo de pruebas
function ejecutarVitest(rutaTest) {
  const carpeta = fs.mkdtempSync(path.join(require("node:os").tmpdir(), "prana-"));
  const salida = path.join(carpeta, "vitest.json");
  const proceso = spawnSync(
    process.execPath,
    [VITEST, "run", path.relative(RAIZ, rutaTest), "--reporter=json", `--outputFile=${salida}`, "--pool=threads", "--no-file-parallelism"],
    { cwd: RAIZ, encoding: "utf8", timeout: 120000, killSignal: "SIGKILL", env: { ...process.env, CI: "true", FORCE_COLOR: "0" } }
  );
  let reporte = null;
  try { reporte = JSON.parse(fs.readFileSync(salida, "utf8")); } catch { reporte = null; }
  fs.rmSync(carpeta, { recursive: true, force: true });
  const fallidos = [];
  let pasados = 0;
  let aviso = "";
  for (const archivo of (reporte && reporte.testResults) || []) {
    for (const r of archivo.assertionResults || []) {
      if (r.status === "passed") pasados++;
      else fallidos.push({ nombre: r.title, mensaje: mensajeVitest((r.failureMessages || [])[0] || "") });
    }
    if (archivo.message && !(archivo.assertionResults || []).length) aviso = mensajeVitest(archivo.message);
  }
  if (!reporte) aviso = "No se pudieron correr las pruebas de la interfaz: ejecuta npm install en la raíz del repo.";
  return { pasados, fallidos, aviso, agotado: Boolean(proceso.error && proceso.error.code === "ETIMEDOUT") };
}

function mensajeVitest(texto) {
  const limpio = String(texto).replace(/\x1b\[[0-9;]*m/g, "");
  const primera = limpio.split(/\r?\n/).find((l) => l.trim()) || "";
  const propio = primera.match(/^(?:AssertionError: |Error: )?(.+?): expected /);
  if (propio) return propio[1];
  if (/Falta el archivo|debe tener un export default/.test(primera)) return primera.replace(/^Error: /, "");
  if (/Failed to (resolve|load)|Cannot find module/.test(primera)) return "No encuentro un archivo que importas: revisa el nombre, la carpeta y la extensión.";
  return primera.length > 220 ? primera.slice(0, 220) + "…" : primera;
}

function primeraLineaDeError(lineas, desde) {
  for (let i = desde + 1; i < lineas.length && !/^(ok|not ok) \d+/.test(lineas[i]); i++) {
    const enLinea = lineas[i].match(/^\s+error: (['"])(.*)\1$/);
    if (enLinea) return traducirError(enLinea[2]);
    if (/^\s+error: \|-?$/.test(lineas[i])) return traducirError((lineas[i + 1] || "").trim());
  }
  return "";
}

function traducirError(mensaje) {
  if (/of undefined/.test(mensaje)) {
    const propiedad = (mensaje.match(/reading '([^']+)'/) || [])[1];
    if (propiedad) {
      return `Se intentó leer "${propiedad}" de algo que vale undefined: ¿olvidaste el return o te faltó validar que exista?`;
    }
    return "Tu función retorna undefined: ¿olvidaste el return?";
  }
  if (/is not a function/.test(mensaje)) {
    return "No encuentro tu función: ¿le cambiaste el nombre o borraste la exportación?";
  }
  return mensaje.replace(/\\"/g, '"');
}

function ejecutar(rutaTest, extra, tiempoMaximo) {
  const proceso = spawnSync(process.execPath, ["--test-reporter=tap", ...extra, rutaTest], {
    cwd: RAIZ,
    encoding: "utf8",
    timeout: tiempoMaximo,
  });
  const lineas = (proceso.stdout || "").split(/\r?\n/);
  const fallidos = [];
  let pasados = 0;

  lineas.forEach((linea, i) => {
    if (/^ok \d+ - /.test(linea)) pasados++;
    const fallo = linea.match(/^not ok \d+ - (.*)$/);
    if (fallo) fallidos.push({ nombre: fallo[1], mensaje: primeraLineaDeError(lineas, i) });
  });

  return {
    pasados,
    fallidos,
    agotado: Boolean(proceso.error && proceso.error.code === "ETIMEDOUT"),
    sintaxis: /SyntaxError/.test(proceso.stderr || ""),
    stderr: proceso.stderr || "",
  };
}

function escaparRegex(texto) {
  return texto.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Si un archivo de tests se queda colgado, se corre cada test por separado
// para no perder la nota de los que sí pasan.
function ejecutarUnoPorUno(rutaTest, nombres) {
  const resultado = { pasados: 0, fallidos: [] };
  for (const nombre of nombres) {
    const r = ejecutar(rutaTest, [`--test-name-pattern=^${escaparRegex(nombre)}$`], TIEMPO_POR_TEST_MS);
    if (r.agotado) {
      resultado.fallidos.push({ nombre, mensaje: "Tiempo agotado: tu servidor no respondió" });
    } else {
      resultado.pasados += Math.min(r.pasados, 1);
      resultado.fallidos.push(...r.fallidos);
    }
  }
  return resultado;
}

function correrEjercicio(ejercicio) {
  const rutaTest = path.join(RAIZ, ejercicio.test);
  const nombres = nombresDeTests(rutaTest);
  const total = nombres.length;
  if (ejercicio.runner === "vitest") {
    const v = ejecutarVitest(rutaTest);
    return { id: ejercicio.id, titulo: ejercicio.titulo, modulo: moduloDe(ejercicio), pasados: Math.min(v.pasados, total), total, fallidos: v.fallidos, aviso: v.agotado ? "Tiempo agotado." : v.aviso };
  }
  let r = ejecutar(rutaTest, [], TIEMPO_MAXIMO_MS);

  let aviso = "";
  if (r.agotado) {
    aviso = "Tiempo agotado: revisa que todas tus rutas respondan.";
    r = ejecutarUnoPorUno(rutaTest, nombres);
  } else if (r.sintaxis) {
    aviso = "Hay un error de sintaxis (SyntaxError) en los tests: avísale a la profe.";
  }

  return {
    id: ejercicio.id,
    titulo: ejercicio.titulo,
    modulo: moduloDe(ejercicio),
    pasados: Math.min(r.pasados, total),
    total,
    fallidos: r.fallidos,
    aviso,
  };
}

function calcularNota(resultados) {
  const pasados = resultados.reduce((suma, r) => suma + r.pasados, 0);
  const total = resultados.reduce((suma, r) => suma + r.total, 0);
  const nota = total === 0 ? 0 : Math.round((pasados / total) * 50) / 10;
  return { pasados, total, nota };
}

function icono(r) {
  if (r.pasados === r.total) return "✅";
  return r.pasados > 0 ? "🟡" : "❌";
}

function imprimirEnConsola(resultados, resumen) {
  console.log(`\n${CONFIG.curso} · Resultados de tu entrega\n`);
  for (const r of resultados) {
    console.log(`${icono(r)} ${r.id} ${r.titulo.padEnd(26)} ${r.pasados}/${r.total} tests`);
    if (r.aviso) console.log(`     ⚠️  ${r.aviso}`);
    for (const f of r.fallidos.slice(0, MAX_FALLOS_EN_CONSOLA)) {
      console.log(`     ✗ ${f.nombre}`);
      if (f.mensaje) console.log(`       → ${f.mensaje}`);
    }
    const ocultos = r.fallidos.length - MAX_FALLOS_EN_CONSOLA;
    if (ocultos > 0) console.log(`     … y ${ocultos} test(s) más por corregir`);
  }
  console.log("");
  for (const m of resumen.modulos) {
    console.log(`📊 ${m.nombre} · Tests aprobados: ${m.pasados}/${m.total} · 🎯 Nota: ${m.nota.toFixed(1)} / 5.0`);
  }
  console.log("");
}

function escribirResumenGithub(resultados, resumen) {
  const filas = resultados.map(
    (r) => `| ${icono(r)} | ${r.id} · ${r.titulo} | ${r.pasados}/${r.total} |`
  );
  const detalles = resultados
    .filter((r) => r.fallidos.length || r.aviso)
    .map((r) => {
      const items = r.fallidos.map((f) => `- ✗ ${f.nombre}${f.mensaje ? ` → ${f.mensaje}` : ""}`);
      if (r.aviso) items.unshift(`- ⚠️ ${r.aviso}`);
      return `**${r.id} · ${r.titulo}**\n${items.join("\n")}`;
    });

  const markdown = [
    ...resumen.modulos.map((m) => `## 🎯 Nota ${m.nombre}: ${m.nota.toFixed(1)} / 5.0 (${m.pasados}/${m.total} tests)`),
    "",
    "| Estado | Ejercicio | Tests |",
    "|---|---|---|",
    ...filas,
    "",
    detalles.length ? "### Qué falta por corregir\n\n" + detalles.join("\n\n") : "### ¡Todo perfecto! 🎉",
  ].join("\n");

  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, markdown + "\n");
  }
  const paraArtefacto = resultados.map(({ id, pasados, total }) => ({ id, pasados, total }));
  fs.writeFileSync(path.join(RAIZ, "resultado.json"), JSON.stringify({ ejercicios: paraArtefacto }));
}

const filtro = (process.argv[2] || "").toUpperCase();
let ejercicios;
if (/^M\d+$/.test(filtro)) {
  ejercicios = CONFIG.ejercicios.filter((e) => moduloDe(e) === Number(filtro.slice(1)));
} else if (/^F\d+$/.test(filtro)) {
  ejercicios = CONFIG.ejercicios.filter((e) => e.titulo.toUpperCase().startsWith(`${filtro} `));
} else if (filtro) {
  ejercicios = CONFIG.ejercicios.filter((e) => e.id === filtro.padStart(2, "0"));
} else {
  const abiertos = MODULOS.filter(abierto).map((m) => m.numero);
  const activos = abiertos.length ? abiertos : [CONFIG.moduloActivo || MODULOS[MODULOS.length - 1].numero];
  ejercicios = CONFIG.ejercicios.filter((e) => activos.includes(moduloDe(e)));
}

if (ejercicios.length === 0) {
  const ids = [...CONFIG.ejercicios.map((e) => e.id), "F1…F8", ...MODULOS.map((m) => `M${m.numero}`)].join(", ");
  console.log(`No encontré "${process.argv[2]}". Los disponibles son: ${ids}`);
  process.exit(1);
}

const resultados = ejercicios.map(correrEjercicio);
const numeros = [...new Set(resultados.map((r) => r.modulo))];
const resumen = {
  ...calcularNota(resultados),
  modulos: numeros.map((n) => ({ numero: n, nombre: nombreModulo(n), ...calcularNota(resultados.filter((r) => r.modulo === n)) })),
};

imprimirEnConsola(resultados, resumen);
if (EN_GITHUB) escribirResumenGithub(resultados, resumen);

process.exitCode = resumen.pasados === resumen.total ? 0 : 1;
