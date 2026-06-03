/**
 * Generador de animación SVG de dientes — looping, sin video, professional dental aesthetic
 * Boca abierta con encías rosadas, filas superiores e inferiores con movimiento suave
 */

const W = 1440, H = 760, CX = W / 2;
const NS = "http://www.w3.org/2000/svg";

// ─── Fórmula del arco dental ───────────────────────────────────────────────
// y = EDGE_Y + AMP * 4 * t * (1-t)  donde t = x/W
// En centro (x=720, t=0.5): y = EDGE_Y + AMP
function upperGumY(x) {
  const t = x / W;
  return 75 + 800 * t * (1 - t); // 75 en extremos, 275 en centro
}

function lowerGumY(x) {
  const t = x / W;
  return (H - 75) - 800 * t * (1 - t); // H-75 en extremos, H-275=485 en centro
}

// ─── Datos de dientes (lado derecho desde centro hacia afuera) ─────────────
const TEETH_RIGHT = [
  { cx: 746, w: 25, h: 87 },  // incisivo lateral
  { cx: 784, w: 24, h: 81 },
  { cx: 823, w: 29, h: 86 },  // canino
  { cx: 870, w: 34, h: 71 },  // 1er premolar
  { cx: 920, w: 33, h: 65 },  // 2do premolar
  { cx: 983, w: 48, h: 59 },  // 1er molar
  { cx: 1050,w: 49, h: 53 },  // 2do molar
  { cx: 1120,w: 45, h: 47 },  // 3er molar
  { cx: 1190,w: 41, h: 40 },  // molar posterior (semi-oculto)
];

// Espejo para lado izquierdo
const TEETH_LEFT = TEETH_RIGHT.map(t => ({ ...t, cx: W - t.cx }));

// ─── Path de diente superior (cuelga hacia abajo) ─────────────────────────
function upperToothPath(cx, gumY, w, h) {
  const x = cx - w / 2;
  const r = Math.min(w * 0.38, h * 0.3);
  return `M${x},${gumY} L${x+w},${gumY} L${x+w},${gumY+h-r} Q${x+w},${gumY+h} ${x+w-r},${gumY+h} L${x+r},${gumY+h} Q${x},${gumY+h} ${x},${gumY+h-r} Z`;
}

// ─── Path de diente inferior (apunta hacia arriba) ─────────────────────────
function lowerToothPath(cx, gumY, w, h) {
  const x = cx - w / 2;
  const r = Math.min(w * 0.38, h * 0.3);
  return `M${x},${gumY} L${x+w},${gumY} L${x+w},${gumY-h+r} Q${x+w},${gumY-h} ${x+w-r},${gumY-h} L${x+r},${gumY-h} Q${x},${gumY-h} ${x},${gumY-h+r} Z`;
}

// ─── Crear elemento SVG ────────────────────────────────────────────────────
function el(tag, attrs = {}) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  return e;
}

// ─── Constructor principal ─────────────────────────────────────────────────
export function buildTeethSvg() {
  const svg = el("svg", {
    viewBox: `0 0 ${W} ${H}`,
    preserveAspectRatio: "xMidYMid slice",
    "aria-hidden": "true",
  });
  svg.style.cssText = "position:absolute;inset:0;width:100%;height:100%;z-index:0;";

  // ── DEFS ──────────────────────────────────────────────────────────────────
  const defs = el("defs");
  defs.innerHTML = `
    <!-- Fondo -->
    <radialGradient id="bgGrad" cx="50%" cy="48%" r="70%">
      <stop offset="0%"   stop-color="#D4ECF4"/>
      <stop offset="100%" stop-color="#B2D9E6"/>
    </radialGradient>

    <!-- Diente — gradiente interior para efecto 3D -->
    <linearGradient id="toothFill" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%"   stop-color="#EAFAFF"/>
      <stop offset="30%"  stop-color="#FFFFFF"/>
      <stop offset="70%"  stop-color="#F6FCFF"/>
      <stop offset="100%" stop-color="#DCF0F8"/>
    </linearGradient>
    <linearGradient id="toothFillL" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%"   stop-color="#DCF0F8"/>
      <stop offset="30%"  stop-color="#F6FCFF"/>
      <stop offset="70%"  stop-color="#FFFFFF"/>
      <stop offset="100%" stop-color="#EAFAFF"/>
    </linearGradient>

    <!-- Encía superior -->
    <linearGradient id="upperGum" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%"   stop-color="#D8909F"/>
      <stop offset="50%"  stop-color="#EDB8C4"/>
      <stop offset="100%" stop-color="#F5CDD5"/>
    </linearGradient>
    <!-- Encía inferior -->
    <linearGradient id="lowerGum" x1="0%" y1="100%" x2="0%" y2="0%">
      <stop offset="0%"   stop-color="#D8909F"/>
      <stop offset="50%"  stop-color="#EDB8C4"/>
      <stop offset="100%" stop-color="#F5CDD5"/>
    </linearGradient>

    <!-- Glow teal central -->
    <radialGradient id="centerGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%"   stop-color="#00E8D8" stop-opacity="0.55"/>
      <stop offset="35%"  stop-color="#00C5B5" stop-opacity="0.30"/>
      <stop offset="75%"  stop-color="#00A8A0" stop-opacity="0.10"/>
      <stop offset="100%" stop-color="#00A8A0" stop-opacity="0"/>
    </radialGradient>

    <!-- Brillo en dientes (highlight lateral izquierdo) -->
    <linearGradient id="highlight" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%"   stop-color="white" stop-opacity="0.5"/>
      <stop offset="15%"  stop-color="white" stop-opacity="0"/>
    </linearGradient>

    <!-- Sombra suave en la unión encía-diente -->
    <linearGradient id="gumShadow" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%"   stop-color="rgba(100,30,50,0.18)"/>
      <stop offset="100%" stop-color="rgba(100,30,50,0)"/>
    </linearGradient>
    <linearGradient id="gumShadowL" x1="0%" y1="100%" x2="0%" y2="0%">
      <stop offset="0%"   stop-color="rgba(100,30,50,0.18)"/>
      <stop offset="100%" stop-color="rgba(100,30,50,0)"/>
    </linearGradient>

    <!-- Reborde de holograma -->
    <radialGradient id="ringGlow" cx="50%" cy="50%" r="50%">
      <stop offset="70%"  stop-color="#00DDD0" stop-opacity="0"/>
      <stop offset="90%"  stop-color="#00DDD0" stop-opacity="0.6"/>
      <stop offset="100%" stop-color="#00DDD0" stop-opacity="0"/>
    </radialGradient>

    <filter id="toothShadow" x="-8%" y="-5%" width="120%" height="120%">
      <feDropShadow dx="1" dy="3" stdDeviation="4" flood-color="rgba(0,80,100,0.12)"/>
    </filter>
    <filter id="glowBlur">
      <feGaussianBlur in="SourceGraphic" stdDeviation="18"/>
    </filter>
    <filter id="glowBlurSm">
      <feGaussianBlur in="SourceGraphic" stdDeviation="6"/>
    </filter>
  `;
  svg.appendChild(defs);

  // ── FONDO ─────────────────────────────────────────────────────────────────
  svg.appendChild(el("rect", { width: W, height: H, fill: "url(#bgGrad)" }));

  // ── GLOW CENTRAL (blurred) ────────────────────────────────────────────────
  const glowGroup = el("g", { filter: "url(#glowBlur)" });
  glowGroup.appendChild(el("ellipse", {
    cx: CX, cy: H * 0.50, rx: 480, ry: 260,
    fill: "url(#centerGlow)",
  }));
  svg.appendChild(glowGroup);

  // ── MANDÍBULA SUPERIOR ────────────────────────────────────────────────────
  const upperJaw = el("g");
  upperJaw.id = "upperJaw";

  // Encía — cubre todo lo de arriba hasta el arco
  // Bezier: M 0,0 L W,0 L W,75 Q CX,{ctrl} 0,75 Z
  // Para que el punto medio esté en y=275: ctrl_y = 475
  const upperGumPath = el("path", {
    d: `M0,0 L${W},0 L${W},75 Q${CX},475 0,75 Z`,
    fill: "url(#upperGum)",
  });
  upperJaw.appendChild(upperGumPath);

  // Sombra en el borde inferior de la encía
  upperJaw.appendChild(el("path", {
    d: `M0,75 Q${CX},475 ${W},75 L${W},115 Q${CX},515 0,115 Z`,
    fill: "url(#gumShadow)",
    opacity: "0.5",
  }));

  // Dientes superiores (ambos lados)
  const allUpperTeeth = [
    ...TEETH_LEFT.map(t => ({ ...t, side: "left" })).reverse(),
    ...TEETH_RIGHT.map(t => ({ ...t, side: "right" })),
  ];

  allUpperTeeth.forEach(({ cx, w, h, side }, i) => {
    const gy = upperGumY(cx);
    const path = el("path", {
      d: upperToothPath(cx, gy, w, h),
      fill: side === "right" ? "url(#toothFill)" : "url(#toothFillL)",
      filter: "url(#toothShadow)",
    });
    upperJaw.appendChild(path);

    // Highlight
    const x = cx - w / 2;
    upperJaw.appendChild(el("path", {
      d: upperToothPath(cx, gy, w, h),
      fill: "url(#highlight)",
      opacity: "0.6",
    }));

    // Línea separadora entre dientes
    upperJaw.appendChild(el("line", {
      x1: x + w, y1: gy + 4,
      x2: x + w, y2: gy + h * 0.55,
      stroke: "rgba(150,200,220,0.35)", "stroke-width": "1",
    }));
  });

  svg.appendChild(upperJaw);

  // ── MANDÍBULA INFERIOR ────────────────────────────────────────────────────
  const lowerJaw = el("g");
  lowerJaw.id = "lowerJaw";

  // Encía inferior — ctrl_y para bezier inverso
  // Para que midpoint esté en y=H-275=485: ctrl_y = H - 475 = 285
  const lowerGumPath = el("path", {
    d: `M0,${H} L${W},${H} L${W},${H-75} Q${CX},${H-475} 0,${H-75} Z`,
    fill: "url(#lowerGum)",
  });
  lowerJaw.appendChild(lowerGumPath);

  // Sombra en el borde superior de la encía inferior
  lowerJaw.appendChild(el("path", {
    d: `M0,${H-75} Q${CX},${H-475} ${W},${H-75} L${W},${H-115} Q${CX},${H-515} 0,${H-115} Z`,
    fill: "url(#gumShadowL)",
    opacity: "0.5",
  }));

  // Dientes inferiores
  const allLowerTeeth = [
    ...TEETH_LEFT.map(t => ({ ...t, side: "left" })).reverse(),
    ...TEETH_RIGHT.map(t => ({ ...t, side: "right" })),
  ];

  allLowerTeeth.forEach(({ cx, w, h, side }) => {
    const gy = lowerGumY(cx);
    const path = el("path", {
      d: lowerToothPath(cx, gy, w, h),
      fill: side === "right" ? "url(#toothFill)" : "url(#toothFillL)",
      filter: "url(#toothShadow)",
    });
    lowerJaw.appendChild(path);

    // Highlight
    lowerJaw.appendChild(el("path", {
      d: lowerToothPath(cx, gy, w, h),
      fill: "url(#highlight)",
      opacity: "0.6",
    }));

    // Separador
    const x = cx - w / 2;
    lowerJaw.appendChild(el("line", {
      x1: x + w, y1: gy - 4,
      x2: x + w, y2: gy - h * 0.55,
      stroke: "rgba(150,200,220,0.35)", "stroke-width": "1",
    }));
  });

  svg.appendChild(lowerJaw);

  // ── ANILLOS DE HOLOGRAMA (centro inferior) ────────────────────────────────
  const holoGroup = el("g", { opacity: "0.85" });
  holoGroup.id = "holoRings";

  const ringCY = H * 0.617; // ligeramente debajo del centro
  [90, 65, 44, 28, 16].forEach((rx, i) => {
    const ring = el("ellipse", {
      cx: CX, cy: ringCY,
      rx, ry: rx * 0.38,
      fill: "none",
      stroke: "#00DDD0",
      "stroke-width": i < 2 ? "1.5" : "1",
      opacity: 0.85 - i * 0.15,
    });
    holoGroup.appendChild(ring);
  });

  // Punto central del holograma
  const dot = el("circle", {
    cx: CX, cy: ringCY, r: 4,
    fill: "#00DDD0", opacity: "0.9",
  });
  holoGroup.appendChild(dot);

  // Glow suave detrás de los anillos
  const ringGlowEl = el("ellipse", {
    cx: CX, cy: ringCY, rx: 100, ry: 38,
    fill: "#00DDD0", opacity: "0.18",
    filter: "url(#glowBlurSm)",
  });
  svg.appendChild(ringGlowEl);
  svg.appendChild(holoGroup);

  return svg;
}
