// Se ejecuta antes de cada archivo de pruebas de la interfaz. NO lo modifiques.
// Desde la Fase 6 cambia la forma en que axios hace peticiones: en lugar de ir a tu API,
// le responde un servidor falso de Estudio Prana que vive en tests/web/ayudas.js.
import axios from "axios";
import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";
import { manejarPeticion } from "./ayudas.js";

axios.defaults.adapter = (config) => manejarPeticion(config);

afterEach(() => cleanup());
