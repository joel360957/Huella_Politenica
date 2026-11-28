/* ==========================================================
   Huella Digital Politécnica · Grupo 3IM12
   Lógica de la página de inicio: tarjetas informativas
   ========================================================== */

/* ---------- 1. Tarjetas informativas (abrir / cerrar) ---------- */
document.querySelectorAll(".card").forEach((card) => {
  const boton = card.querySelector(".card-toggle");
  boton.addEventListener("click", () => {
    const abierta = card.classList.toggle("open");
    boton.setAttribute("aria-expanded", abierta); // accesibilidad
  });
});
