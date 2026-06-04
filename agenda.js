// ══════════════════════════════════════════════════════════════════════
//  CONFIGURACIÓN — pega aquí la URL de tu Google Apps Script
// ══════════════════════════════════════════════════════════════════════
const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxmCUxu496jzg1EKBbGMi0SWoWq4dn7BCa51_Jld2cKEJ3d76nRlWCH5gKH0XeU8NeR/exec";

/* ── Estado de pasos ────────────────────────────────────────────────── */

let dateSelected   = false;
let submitSuccess  = false;

function checkSteps() {
  const nombre = document.getElementById("f-nombre")?.value.trim() ?? "";
  const s1 = nombre !== "";
  const s2 = s1 && dateSelected;
  const s3 = s2;
  const s4 = submitSuccess;

  const done = [s1, s2, s3, s4];
  const firstIncomplete = done.findIndex(v => !v);

  document.querySelectorAll(".step").forEach((el, i) => {
    el.classList.remove("step-done", "step-active");
    if (done[i]) {
      el.classList.add("step-done");
    } else if (i === firstIncomplete) {
      el.classList.add("step-active");
    }
  });
}

// Escuchar cuando se selecciona una fecha en el calendario
document.addEventListener("dateSelected", () => {
  dateSelected = true;
  checkSteps();
  checkDisponibilidad();
});

// Re-verificar disponibilidad si cambia el doctor
document.getElementById("f-doctor")?.addEventListener("change", checkDisponibilidad);

// Escuchar cuando el usuario escribe en el nombre
document.getElementById("f-nombre")?.addEventListener("input", checkSteps);

// Inicializar pasos al cargar
checkSteps();

/* ── Disponibilidad de horarios ─────────────────────────────────────── */

async function checkDisponibilidad() {
  const fecha  = document.getElementById("f-fecha")?.value  ?? "";
  const doctor = document.getElementById("f-doctor")?.value ?? "";
  const select = document.getElementById("f-hora");

  if (!fecha.includes("/") || !doctor || !select) return;

  select.style.opacity = "0.5";

  try {
    const ctrl = new AbortController();
    const t    = setTimeout(() => ctrl.abort(), 8000);
    const res  = await fetch(APPS_SCRIPT_URL, {
      method: "POST",
      body: JSON.stringify({ action: "disponibilidad", doctor, fecha }),
      signal: ctrl.signal,
    });
    clearTimeout(t);

    const { busySlots = [] } = await res.json();

    Array.from(select.options).forEach(opt => {
      if (!opt.dataset.orig) opt.dataset.orig = opt.text;
      const busy   = busySlots.includes(opt.value);
      opt.disabled = busy;
      opt.text     = busy ? opt.dataset.orig + " — Ocupado" : opt.dataset.orig;
    });

    if (select.options[select.selectedIndex]?.disabled) {
      const libre = Array.from(select.options).find(o => !o.disabled);
      if (libre) select.value = libre.value;
    }

  } catch {
    // Si falla la consulta, dejar todas las horas disponibles
  } finally {
    select.style.opacity = "";
  }
}

/* ── Datos del formulario ───────────────────────────────────────────── */

function getFormData() {
  return {
    nombre:   document.getElementById("f-nombre")?.value.trim()   ?? "",
    email:    document.getElementById("f-email")?.value.trim()    ?? "",
    telefono: document.getElementById("f-telefono")?.value.trim() ?? "",
    servicio: document.getElementById("f-servicio")?.value        ?? "",
    fecha:    document.getElementById("f-fecha")?.value           ?? "",
    hora:     document.getElementById("f-hora")?.value            ?? "10:00",
    doctor:   document.getElementById("f-doctor")?.value          ?? "",
  };
}

function validate(data) {
  if (!data.nombre) return "Por favor ingresa el nombre del paciente.";
  if (!data.fecha || !data.fecha.includes("/")) return "Selecciona una fecha en el calendario.";
  return null;
}

/* ── Enviar cita al Apps Script ─────────────────────────────────────── */

async function enviarCita(data) {
  setBtnState("loading");
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  try {
    const res = await fetch(APPS_SCRIPT_URL, {
      method: "POST",
      body: JSON.stringify(data),
      signal: controller.signal,
    });
    clearTimeout(timeout);
    const result = await res.json();
    if (result.success) {
      submitSuccess = true;
      checkSteps();
      showFeedback("success", "Cita agendada");
    } else {
      showFeedback("error", result.error ?? "Error al agendar.");
    }
  } catch (err) {
    clearTimeout(timeout);
    const msg = err.name === "AbortError"
      ? "Tiempo de espera agotado — intenta de nuevo."
      : "Error de conexión — verifica tu internet.";
    showFeedback("error", msg);
  }
}

/* ── Estado y feedback del botón ────────────────────────────────────── */

const btn      = document.querySelector(".btn-confirmar");
const origText = btn?.textContent ?? "CONFIRMAR CITA";

function setBtnState(state) {
  if (!btn) return;
  if (state === "loading") {
    btn.textContent   = "Agendando...";
    btn.disabled      = true;
    btn.style.opacity = "0.7";
  } else {
    btn.disabled      = false;
    btn.style.opacity = "";
  }
}

function showFeedback(type, msg) {
  if (!btn) return;
  btn.disabled         = false;
  btn.style.opacity    = "";
  btn.textContent      = (type === "success" ? "✓ " : "✗ ") + msg;
  btn.style.background = type === "success" ? "#009E91" : "#c0392b";
  setTimeout(() => {
    btn.textContent      = origText;
    btn.style.background = "";
  }, 3500);
}

/* ── Click principal ────────────────────────────────────────────────── */

btn?.addEventListener("click", () => {
  const data = getFormData();
  const err  = validate(data);
  if (err) { showFeedback("error", err); return; }
  enviarCita(data);
});
