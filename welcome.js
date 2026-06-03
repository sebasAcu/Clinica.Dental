import { animate, stagger } from "https://cdn.jsdelivr.net/npm/motion@12/+esm";

const ws      = document.getElementById("ws");
const wsEnter = document.getElementById("wsEnter");

/* ── Bloquear scroll mientras la bienvenida está abierta ── */
document.body.style.overflow = "hidden";

/* ── Secuencia de entrada cinematográfica ──────────────────────────────── */
async function playEntrance() {
  // 1. Pantalla negra al inicio
  ws.style.opacity = "0";
  await delay(60);

  // 2. Fade-in del fondo oscuro
  animate(ws, { opacity: [0, 1] }, { duration: 0.7, easing: "ease-out" });
  await delay(500);

  // 3. Logo aparece con scale y glow
  animate("#wsLogo", { opacity: [0, 1], scale: [0.65, 1] }, {
    duration: 0.75, easing: [0.34, 1.56, 0.64, 1],
  });
  await delay(550);

  // 4. Línea superior se expande desde centro
  animate("#wsLineTop", { opacity: [0, 1] }, { duration: 0.4 });
  animate("#wsLineTop .ws-line-bar", { scaleX: [0, 1] }, {
    duration: 0.6, easing: "ease-out", delay: stagger(0.12),
  });
  await delay(400);

  // 5. "BIENVENIDO A" sube suavemente
  animate("#wsBienvenido", { opacity: [0, 1], y: [14, 0] }, {
    duration: 0.55, easing: "ease-out",
  });
  await delay(280);

  // 6. Marca — "CLÍNICA" y "DENTAL" entran desde lados opuestos
  animate("#wsBrand", { opacity: [0, 1] }, { duration: 0.1 });
  animate(".ws-brand-clinica", { opacity: [0, 1], x: [-40, 0] }, {
    duration: 0.65, easing: [0.25, 1, 0.5, 1],
  });
  await delay(150);
  animate(".ws-brand-dental", { opacity: [0, 1], x: [40, 0] }, {
    duration: 0.65, easing: [0.25, 1, 0.5, 1],
  });
  await delay(500);

  // 7. Tagline y pillares
  animate("#wsTagline", { opacity: [0, 1], y: [10, 0] }, { duration: 0.5, easing: "ease-out" });
  await delay(200);
  animate("#wsPillars", { opacity: [0, 1] }, { duration: 0.5, easing: "ease-out" });
  await delay(300);

  // 8. Línea inferior
  animate("#wsLineBot", { opacity: [0, 1] }, { duration: 0.4 });
  animate("#wsLineBot .ws-line-bar", { scaleX: [0, 1] }, {
    duration: 0.6, easing: "ease-out", delay: stagger(0.12),
  });
  await delay(350);

  // 9. Botón ENTRAR con rebote suave
  animate("#wsEnter", { opacity: [0, 1], y: [16, 0], scale: [0.92, 1] }, {
    duration: 0.55, easing: [0.34, 1.56, 0.64, 1],
  });
  await delay(200);

  // 10. Hint
  animate("#wsHint", { opacity: [0, 1] }, { duration: 0.5 });

  // 11. Las esquinas se animan: crecen un poco
  animate(".ws-c", { opacity: [0, 1] }, { duration: 0.6, delay: stagger(0.08) });
}

/* ── Salida al hacer clic en ENTRAR ───────────────────────────────────── */
async function playExit() {
  ws.classList.add("ws-leaving");

  // Todo colapsa hacia el centro y fade out
  animate("#wsLogo, #wsBrand, #wsBienvenido, #wsTagline, #wsPillars, #wsLineTop, #wsLineBot, #wsEnter, #wsHint", {
    opacity: [1, 0],
    y: [0, -20],
    scale: [1, 0.96],
  }, { duration: 0.45, easing: "ease-in" });

  await delay(300);

  // Cortina que sube para revelar el sitio
  const curtain = document.createElement("div");
  Object.assign(curtain.style, {
    position: "fixed", inset: "0", zIndex: "9998",
    background: "#030C1C",
    transformOrigin: "bottom",
  });
  document.body.appendChild(curtain);

  animate(curtain, { scaleY: [1, 0] }, {
    duration: 0.9, easing: [0.76, 0, 0.24, 1],
    onComplete: () => curtain.remove(),
  });

  // Ocultar el splash
  animate(ws, { opacity: [1, 0] }, { duration: 0.5, easing: "ease-in" });
  await delay(500);

  ws.classList.add("ws-gone");
  document.body.style.overflow = "";
}

/* ── Iniciar ──────────────────────────────────────────────────────────── */
playEntrance();
wsEnter.addEventListener("click", playExit, { once: true });

/* ── Util ─────────────────────────────────────────────────────────────── */
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
