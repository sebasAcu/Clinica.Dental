import { animate, inView } from "https://cdn.jsdelivr.net/npm/motion@12/+esm";


/* ═══ NAVBAR scroll shadow ═══════════════════════════════════════════════ */
const navbar = document.getElementById("navbar");
window.addEventListener("scroll", () => {
  navbar.classList.toggle("scrolled", window.scrollY > 20);
});

/* ═══ NAVBAR active link on scroll ══════════════════════════════════════ */
const sections = document.querySelectorAll("section[id], footer[id]");
const navLinks = document.querySelectorAll(".nav-a");

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        navLinks.forEach((a) => {
          a.classList.toggle("active", a.dataset.section === entry.target.id);
        });
      }
    });
  },
  { threshold: 0.3 }
);
sections.forEach((s) => sectionObserver.observe(s));

/* ═══ MOBILE MENU ════════════════════════════════════════════════════════ */
const hamburger = document.getElementById("hamburger");
const navLinksEl = document.getElementById("navLinks");
hamburger.addEventListener("click", () => {
  const open = navLinksEl.classList.toggle("open");
  hamburger.setAttribute("aria-expanded", open);
});
navLinksEl.querySelectorAll(".nav-a").forEach((a) => {
  a.addEventListener("click", () => navLinksEl.classList.remove("open"));
});

/* ═══ SMOOTH SCROLL HELPER ═══════════════════════════════════════════════ */
function scrollTo(id) {
  const target = document.getElementById(id);
  if (!target) return;
  const top = target.getBoundingClientRect().top + window.scrollY - 72;
  window.scrollTo({ top, behavior: "smooth" });
}

/* ═══ BOTONES HERO FUNCIONALES ═══════════════════════════════════════════ */
document.getElementById("btnAgendarHero")
  .addEventListener("click", () => scrollTo("agenda"));

document.getElementById("btnServiciosHero")
  .addEventListener("click", () => scrollTo("servicios"));

// Botón de navbar
document.querySelector(".btn-nav-cita")
  ?.addEventListener("click", () => scrollTo("agenda"));

// Botón de equipo
document.querySelector(".btn-equipo")
  ?.addEventListener("click", () => scrollTo("equipo"));

/* ═══ SMOOTH SCROLL para todos los <a href="#..."> ══════════════════════ */
document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener("click", (e) => {
    const id = a.getAttribute("href").slice(1);
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    scrollTo(id);
  });
});

/* ═══ HERO ENTRANCE ══════════════════════════════════════════════════════ */
animate("#heroContent", { opacity: [0, 1], y: [28, 0] }, { duration: 0.9, delay: 0.35, easing: "ease-out" });
animate("#badgeRight",  { opacity: [0, 1], x: [36, 0] },  { duration: 0.8, delay: 0.7,  easing: "ease-out" });

/* ═══ SERVICE CARDS — stagger al hacer scroll ════════════════════════════ */
inView(".srv-card", (el) => {
  const cards = [...document.querySelectorAll(".srv-card")];
  animate(el, { opacity: [0, 1], y: [22, 0] }, {
    duration: 0.5,
    delay: cards.indexOf(el) * 0.08,
    easing: "ease-out",
  });
});

/* ═══ TECH CARDS — stagger al hacer scroll ══════════════════════════════ */
inView(".tech-card", (el) => {
  const cards = [...document.querySelectorAll(".tech-card")];
  animate(el, { opacity: [0, 1], y: [22, 0] }, {
    duration: 0.5,
    delay: cards.indexOf(el) * 0.1,
    easing: "ease-out",
  });
});

/* ═══ TECH SLIDER ════════════════════════════════════════════════════════ */
const track = document.getElementById("techTrack");
let sliderIdx = 0;

function visibleCards() {
  if (window.innerWidth >= 1024) return 4;
  if (window.innerWidth >= 768) return 3;
  return 2;
}

function slideUpdate() {
  const cards = [...track.querySelectorAll(".tech-card")];
  const cardW = cards[0]?.offsetWidth + 20 || 0;
  const max = Math.max(0, cards.length - visibleCards());
  sliderIdx = Math.max(0, Math.min(sliderIdx, max));
  animate(track, { x: -sliderIdx * cardW }, { duration: 0.45, easing: [0.25, 1, 0.5, 1] });
}

document.getElementById("techPrev")?.addEventListener("click", () => { sliderIdx--; slideUpdate(); });
document.getElementById("techNext")?.addEventListener("click", () => { sliderIdx++; slideUpdate(); });

/* ═══ CALENDARIO ══════════════════════════════════════════════════════════ */
const MONTHS_ES = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
let calYear = 2026, calMonth = 5;
let selectedDay = 10;

function buildCalendar() {
  const grid = document.getElementById("calGrid");
  const label = document.getElementById("calMonthLabel");
  label.textContent = `${MONTHS_ES[calMonth]} ${calYear}`;

  // Conservar cabeceras (primeros 7 hijos)
  while (grid.children.length > 7) grid.removeChild(grid.lastChild);

  const firstDay = new Date(calYear, calMonth, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const today = new Date();

  for (let i = 0; i < firstDay; i++) {
    const empty = document.createElement("div");
    empty.className = "cal-day cal-day-empty";
    grid.appendChild(empty);
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const cell = document.createElement("div");
    cell.className = "cal-day";
    cell.textContent = d;
    if (d === selectedDay) cell.classList.add("active");
    if (
      d === today.getDate() &&
      calMonth === today.getMonth() &&
      calYear === today.getFullYear() &&
      d !== selectedDay
    ) cell.classList.add("today");

    cell.addEventListener("click", () => {
      document.querySelectorAll(".cal-day.active").forEach(c => c.classList.remove("active"));
      cell.classList.add("active");
      selectedDay = d;
      const dateInput = document.querySelector(".f-input");
      if (dateInput) {
        dateInput.value = `${String(d).padStart(2,"0")} / ${String(calMonth+1).padStart(2,"0")} / ${calYear}`;
      }
    });

    grid.appendChild(cell);
  }
}

document.getElementById("calPrev")?.addEventListener("click", () => {
  calMonth--; if (calMonth < 0) { calMonth = 11; calYear--; } buildCalendar();
});
document.getElementById("calNext")?.addEventListener("click", () => {
  calMonth++; if (calMonth > 11) { calMonth = 0; calYear++; } buildCalendar();
});

buildCalendar();

/* ═══ CONFIRMAR CITA — feedback visual ══════════════════════════════════ */
document.querySelector(".btn-confirmar")?.addEventListener("click", function () {
  const orig = this.textContent;
  this.textContent = "✓ CITA CONFIRMADA";
  this.style.background = "#009E91";
  setTimeout(() => {
    this.textContent = orig;
    this.style.background = "";
  }, 2500);
});
