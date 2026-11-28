/* Huella Digital Politécnica · 3IM12 — Simulador 1: Analizador de contraseñas */

/* ==========================================================
   2. SIMULADOR 1: ANALIZADOR DE CONTRASEÑAS
   ========================================================== */
const inputPwd = document.getElementById("pwd-input");
const btnToggle = document.getElementById("toggle-pwd");
const meter = document.getElementById("meter");
const meterFill = document.getElementById("meter-fill");
const strengthLabel = document.getElementById("strength-label");
const crackTime = document.getElementById("crack-time");
const patternMsg = document.getElementById("pattern-msg");

// Patrones comunes que los atacantes prueban primero
const PATRONES = ["1234", "12345", "qwerty", "password", "contraseña", "contrasena", "admin", "abc123", "ipn", "letmein"];
const REGEX_ANIO = /(19|20)\d{2}/; // años como 2008 o 1936

/** Detecta patrones comunes y devuelve una lista de los encontrados. */
function detectarPatrones(pwd) {
  const baja = pwd.toLowerCase();
  const hallados = PATRONES.filter((p) => baja.includes(p));
  if (REGEX_ANIO.test(pwd)) hallados.push("un año");
  if (/(.)\1{2,}/.test(pwd)) hallados.push("caracteres repetidos");
  return hallados;
}

/** Convierte segundos a un texto legible en español (con tope razonable). */
function formatearTiempo(seg) {
  const ANIO = 3.15e7;
  if (seg < 1) return "menos de un segundo";
  if (seg > 100 * ANIO) return "más de 100 años"; // tope: evita cifras exageradas
  const unidades = [
    ["años", ANIO], ["días", 86400], ["horas", 3600], ["minutos", 60], ["segundos", 1],
  ];
  for (const [nombre, valor] of unidades) {
    if (seg >= valor) {
      const n = Math.floor(seg / valor);
      return n + " " + (n === 1 ? nombre.replace(/s$/, "").replace("año", "año") : nombre);
    }
  }
}

/** Analiza la contraseña y actualiza toda la interfaz en vivo. */
function analizar() {
  const pwd = inputPwd.value;
  const pruebas = {
    length: pwd.length >= 12,
    upper: /[A-Z]/.test(pwd),
    lower: /[a-z]/.test(pwd),
    number: /\d/.test(pwd),
    symbol: /[^A-Za-z0-9]/.test(pwd),
  };
  const patrones = detectarPatrones(pwd);
  pruebas.pattern = pwd.length > 0 && patrones.length === 0;

  // Marcar cada requisito como cumplido o no
  document.getElementById("len-count").textContent = pwd.length;
  document.querySelectorAll("#checks li").forEach((li) => {
    li.classList.toggle("ok", pruebas[li.dataset.check]);
  });
  patternMsg.textContent = patrones.length ? "Patrón detectado: " + patrones.join(", ") + ". Evítalo." : "";

  if (!pwd) {
    actualizarBarra(0, "Escribe algo para empezar", "—", "#ff5d73");
    return;
  }

  // Tamaño del alfabeto según los tipos de caracteres usados
  let alfabeto = 0;
  if (pruebas.lower) alfabeto += 26;
  if (pruebas.upper) alfabeto += 26;
  if (pruebas.number) alfabeto += 10;
  if (pruebas.symbol) alfabeto += 33;

  // Combinaciones posibles; un atacante prueba ~10 mil millones por segundo
  let combinaciones = Math.pow(alfabeto, pwd.length);
  if (patrones.length) combinaciones /= Math.pow(10, 3 * patrones.length); // los patrones se prueban primero
  const segundos = Math.max(combinaciones / 1e10 / 2, 0);

  // Puntaje de 0 a 100: longitud (hasta 50) + variedad (hasta 40) − patrones
  let puntos = Math.min(pwd.length * 4, 50) + ["upper", "lower", "number", "symbol"].filter((k) => pruebas[k]).length * 10;
  puntos = Math.max(0, Math.min(100, puntos - patrones.length * 25));

  let texto, color;
  if (puntos < 35) [texto, color] = ["Muy débil", "#ff5d73"];
  else if (puntos < 60) [texto, color] = ["Débil", "#ff9f43"];
  else if (puntos < 80) [texto, color] = ["Aceptable", "#f7d154"];
  else [texto, color] = ["Fuerte", "#00f5d4"];

  actualizarBarra(puntos, texto, formatearTiempo(segundos), color);
}

/** Pinta la barra de progreso y los textos. */
function actualizarBarra(valor, texto, tiempo, color) {
  meterFill.style.width = valor + "%";
  meterFill.style.background = color;
  meter.setAttribute("aria-valuenow", valor);
  strengthLabel.textContent = texto;
  strengthLabel.style.color = color;
  crackTime.textContent = tiempo;
}

inputPwd.addEventListener("input", analizar);

// Botón mostrar / ocultar
btnToggle.addEventListener("click", () => {
  const oculto = inputPwd.type === "password";
  inputPwd.type = oculto ? "text" : "password";
  btnToggle.textContent = oculto ? "Ocultar" : "Mostrar";
  btnToggle.setAttribute("aria-pressed", oculto);
});

// Generador de contraseña segura de ejemplo (usa un generador criptográfico)
document.getElementById("generate-btn").addEventListener("click", () => {
  const juegos = ["abcdefghijkmnopqrstuvwxyz", "ABCDEFGHJKLMNPQRSTUVWXYZ", "23456789", "!@#$%&*?-_"];
  const todos = juegos.join("");
  const aleatorio = (n) => crypto.getRandomValues(new Uint32Array(1))[0] % n;
  // Garantiza un caracter de cada tipo y completa hasta 16
  const chars = juegos.map((j) => j[aleatorio(j.length)]);
  while (chars.length < 16) chars.push(todos[aleatorio(todos.length)]);
  // Mezcla (Fisher-Yates)
  for (let i = chars.length - 1; i > 0; i--) {
    const j = aleatorio(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  const pwd = chars.join("");
  document.getElementById("generated-pwd").textContent = pwd;
  inputPwd.value = pwd;
  analizar();
});
