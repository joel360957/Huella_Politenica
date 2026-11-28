/* Huella Digital Politécnica · 3IM12 — Simulador 2: Reto de ingeniería social */

/* ==========================================================
   3. SIMULADOR 2: ¿PUEDES ADIVINAR LA CONTRASEÑA?
   ========================================================== */

// Datos de los niveles: perfil, publicaciones, respuestas válidas, pistas y explicación
const NIVELES = [
  {
    nombre: "Ana", emoji: "🐶", bio: "3er semestre · Amante de los perros",
    posts: [
      ["¡Mi perro Max ya aprendió a dar la pata! 🐾", "hace 2 días"],
      ["Nací en 2008 y ya quiero que sea fin de semana 😴", "hace 1 semana"],
    ],
    respuestas: ["max2008", "max08"],
    pistas: ["Piensa en el nombre de su mascota.", "Agrega el año en que nació.", "Empieza con «max» y termina con 4 dígitos."],
    explicacion: "Combinó el nombre de su mascota con su año de nacimiento: dos datos que ella misma publicó. Un atacante los prueba en segundos.",
  },
  {
    nombre: "Diego", emoji: "🏟️", bio: "CECyT · Porra oficial de los Burros Blancos",
    posts: [
      ["¡Orgullo burro blanco desde siempre! 💜", "hace 3 días"],
      ["El IPN se fundó en 1936. ¡Ya casi son 90 años! 🎉", "hace 2 semanas"],
      ["Mi contraseña del wifi es difícil, ¡jamás la adivinarían! 😎", "hace 1 mes"],
    ],
    respuestas: ["burros1936", "burrosblancos1936", "burro1936"],
    pistas: ["Su equipo favorito aparece en sus publicaciones.", "Falta un año que él mencionó.", "Es «burros» + el año de fundación del IPN."],
    explicacion: "Usó su equipo favorito y un año importante. Además presumió que su clave era «difícil», lo que invita a los atacantes a intentarlo.",
  },
  {
    nombre: "Sofía", emoji: "🎂", bio: "Ing. en Sistemas · Fan del café",
    posts: [
      ["Hoy es 12/10, ¡otro año más! Gracias por los saludos 🎂", "hace 1 día"],
      ["Soy Sofi para todos, ¡no me digan Sofía! ☕", "hace 5 días"],
      ["Mi equipo favorito sigue siendo el Politécnico 💜", "hace 3 semanas"],
    ],
    respuestas: ["sofi1210", "sofia1210"],
    pistas: ["Piensa en cómo le gusta que la llamen.", "La fecha de su cumpleaños está en un post (día y mes).", "Apodo + día y mes sin diagonal."],
    explicacion: "Su apodo y su fecha de cumpleaños eran públicos. Los distractores (café, equipo) no importaban: el atacante prueba todas las combinaciones personales.",
  },
];

let nivel = 0, intentos = 3, puntos = 0;
const $ = (id) => document.getElementById(id);

/** Normaliza texto: minúsculas, sin acentos ni espacios. */
const normalizar = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s/g, "");

/** Carga el nivel actual en pantalla. */
function cargarNivel() {
  const n = NIVELES[nivel];
  intentos = 3;
  $("level-title").textContent = `Nivel ${nivel + 1} de ${NIVELES.length}`;
  $("score").textContent = `Puntos: ${puntos}`;
  $("profile-name").textContent = n.nombre;
  $("profile-bio").textContent = n.bio;
  $("profile-avatar").textContent = n.emoji;
  $("posts").innerHTML = "";
  n.posts.forEach(([texto, fecha]) => {
    const div = document.createElement("div");
    div.className = "post";
    div.innerHTML = `<span></span><small></small>`;
    div.children[0].textContent = texto;   // textContent evita inyección de HTML
    div.children[1].textContent = fecha;
    $("posts").appendChild(div);
  });
  $("attempts").textContent = "Intentos restantes: 3";
  $("hint").textContent = "";
  $("result").hidden = true;
  $("guess-form").hidden = false;
  $("guess-input").value = "";
  $("guess-input").focus();
}

/** Termina el nivel mostrando el resultado y la explicación. */
function terminarNivel(gano) {
  const n = NIVELES[nivel];
  const res = $("result");
  res.className = "result " + (gano ? "win" : "lose");
  $("result-title").textContent = gano ? "¡Lo lograste!" : "Se acabaron los intentos";
  $("result-text").textContent =
    `La contraseña de ${n.nombre} era «${n.respuestas[0]}». ${n.explicacion}`;
  const ultimo = nivel === NIVELES.length - 1;
  $("next-btn").textContent = ultimo ? "Jugar de nuevo" : "Siguiente nivel";
  if (ultimo) $("result-text").textContent += ` Puntaje final: ${puntos} de 90. Recuerda: lo que publicas te representa.`;
  res.hidden = false;
  $("guess-form").hidden = true;
}

// Al enviar una respuesta
$("guess-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const n = NIVELES[nivel];
  const intento = normalizar($("guess-input").value);
  if (!intento) return;

  if (n.respuestas.includes(intento)) {
    puntos += intentos * 10; // más puntos si adivinas con menos pistas
    $("score").textContent = `Puntos: ${puntos}`;
    return terminarNivel(true);
  }

  intentos--;
  $("attempts").textContent = `Intentos restantes: ${intentos}`;
  $("guess-input").value = "";
  $("guess-form").classList.remove("shake");
  void $("guess-form").offsetWidth; // reinicia la animación
  $("guess-form").classList.add("shake");

  if (intentos === 0) return terminarNivel(false);
  // Pista progresiva: 1ª pista tras el primer fallo, 2ª tras el segundo
  $("hint").textContent = "Pista: " + n.pistas[2 - intentos];
});

// Botón siguiente nivel / reiniciar
$("next-btn").addEventListener("click", () => {
  if (nivel === NIVELES.length - 1) { nivel = 0; puntos = 0; } else { nivel++; }
  cargarNivel();
});

// Inicio
cargarNivel();
