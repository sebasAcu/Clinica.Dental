// ══════════════════════════════════════════════════════════════════════
//  CLÍNICA DENTAL — Google Apps Script para agendar citas
//
//  Cómo desplegar:
//  1. Ve a https://script.google.com → Nuevo proyecto
//  2. Pega todo este código (reemplaza lo que hay)
//  3. Guarda (Ctrl+S)
//  4. Desplegar → Nueva implementación
//     - Tipo: Aplicación web
//     - Ejecutar como: Yo (tu cuenta de Google)
//     - Quién tiene acceso: Cualquier usuario
//  5. Autoriza los permisos cuando te lo pida
//  6. Copia la URL de la aplicación web
//  7. Pégala en agenda.js → const APPS_SCRIPT_URL = "..."
// ══════════════════════════════════════════════════════════════════════

function doGet(e) {
  try {
    const doctor = e.parameter.doctor ?? "";
    const fecha  = e.parameter.fecha  ?? "";

    if (!doctor || !fecha) return respuesta({ busySlots: [] });

    const p      = fecha.split("/").map(s => parseInt(s.trim(), 10));
    const inicio = new Date(p[2], p[1] - 1, p[0], 0,  0,  0);
    const fin    = new Date(p[2], p[1] - 1, p[0], 23, 59, 59);

    const eventos   = CalendarApp.getDefaultCalendar().getEvents(inicio, fin);
    const busySlots = eventos
      .filter(ev => ev.getDescription().includes(doctor))
      .map(ev => {
        const s = ev.getStartTime();
        return String(s.getHours()).padStart(2, "0") + ":" + String(s.getMinutes()).padStart(2, "0");
      });

    return respuesta({ busySlots });
  } catch (err) {
    return respuesta({ busySlots: [], error: err.message });
  }
}

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);

    // Consulta de disponibilidad
    if (data.action === "disponibilidad") {
      const p      = data.fecha.split("/").map(s => parseInt(s.trim(), 10));
      const inicio = new Date(p[2], p[1] - 1, p[0], 0,  0,  0);
      const fin    = new Date(p[2], p[1] - 1, p[0], 23, 59, 59);
      const eventos   = CalendarApp.getDefaultCalendar().getEvents(inicio, fin);
      const busySlots = eventos
        .filter(ev => ev.getDescription().includes(data.doctor))
        .map(ev => {
          const s = ev.getStartTime();
          return String(s.getHours()).padStart(2, "0") + ":" + String(s.getMinutes()).padStart(2, "0");
        });
      return respuesta({ busySlots });
    }

    // Parsear fecha "DD / MM / YYYY" y hora "HH:MM"
    const partesFecha = data.fecha.split("/").map(s => parseInt(s.trim(), 10));
    const [hh, mm]    = data.hora.split(":").map(Number);

    const inicio = new Date(partesFecha[2], partesFecha[1] - 1, partesFecha[0], hh, mm);
    const fin    = new Date(inicio.getTime() + 60 * 60 * 1000); // +1 hora

    const titulo      = "Cita — " + data.servicio + " · " + data.nombre;
    const descripcion = [
      "Paciente : " + data.nombre,
      "Email    : " + (data.email    || "—"),
      "Teléfono : " + (data.telefono || "—"),
      "Doctor   : " + data.doctor,
      "Servicio : " + data.servicio,
    ].join("\n");

    const calendario = CalendarApp.getDefaultCalendar();

    // Verificar conflicto buscando todo el día
    const diaInicio  = new Date(partesFecha[2], partesFecha[1] - 1, partesFecha[0], 0, 0, 0);
    const diaFin     = new Date(partesFecha[2], partesFecha[1] - 1, partesFecha[0], 23, 59, 59);
    const existentes = calendario.getEvents(diaInicio, diaFin);
    const conflicto  = existentes.some(function(ev) {
      if (!ev.getDescription().includes(data.doctor)) return false;
      var s = ev.getStartTime().getTime();
      var f = ev.getEndTime().getTime();
      return inicio.getTime() < f && fin.getTime() > s;
    });
    if (conflicto) {
      return respuesta({ success: false, error: "Horario ocupado. Elige otra hora." });
    }

    const evento = calendario.createEvent(titulo, inicio, fin, {
      description: descripcion,
    });

    evento.addEmailReminder(24 * 60); // 24 horas antes
    evento.addPopupReminder(30);      // 30 minutos antes

    if (data.email && data.email.includes("@")) {
      enviarCorreoConfirmacion(data);
    }

    return respuesta({ success: true, eventoId: evento.getId() });

  } catch (err) {
    return respuesta({ success: false, error: err.message });
  }
}

function enviarCorreoConfirmacion(data) {
  const [d, m, y] = data.fecha.split("/").map(s => s.trim());
  const [hh, mm]  = data.hora.split(":");
  const hora12    = formatHora12(parseInt(hh), parseInt(mm));

  const asunto = "✅ Confirmación de cita — Clínica Dental";

  const cuerpo = "Hola " + data.nombre + ",\n\n"
    + "Tu cita ha sido agendada exitosamente. Aquí están los detalles:\n\n"
    + "  Servicio : " + data.servicio + "\n"
    + "  Fecha    : " + d + "/" + m + "/" + y + "\n"
    + "  Hora     : " + hora12 + "\n"
    + "  Doctor   : " + data.doctor + "\n\n"
    + "Si necesitas cancelar o reagendar, contáctanos por WhatsApp al 55 1234 5678.\n\n"
    + "¡Nos vemos pronto!\n"
    + "Clínica Dental";

  const html = "<div style='font-family:Arial,sans-serif;max-width:520px;margin:0 auto'>"
    + "<div style='background:#0d9488;padding:28px 32px;border-radius:10px 10px 0 0'>"
    + "<h1 style='color:#fff;margin:0;font-size:22px'>Clínica Dental</h1>"
    + "<p style='color:#ccfbf1;margin:4px 0 0;font-size:13px'>Tecnología avanzada para tu sonrisa</p>"
    + "</div>"
    + "<div style='background:#f8fafc;padding:28px 32px;border-radius:0 0 10px 10px;border:1px solid #e2e8f0'>"
    + "<h2 style='color:#0f172a;margin:0 0 6px'>✅ Cita confirmada</h2>"
    + "<p style='color:#64748b;margin:0 0 24px'>Hola <strong>" + data.nombre + "</strong>, tu cita fue agendada exitosamente.</p>"
    + "<table style='width:100%;border-collapse:collapse'>"
    + fila("Servicio", data.servicio)
    + fila("Fecha", d + "/" + m + "/" + y)
    + fila("Hora", hora12)
    + fila("Doctor", data.doctor)
    + "</table>"
    + "<p style='margin:24px 0 0;color:#64748b;font-size:13px'>"
    + "¿Necesitas cancelar o reagendar? Escríbenos al <strong>55 1234 5678</strong>.</p>"
    + "</div></div>";

  MailApp.sendEmail({
    to:       data.email,
    subject:  asunto,
    body:     cuerpo,
    htmlBody: html,
  });
}

function fila(label, valor) {
  return "<tr>"
    + "<td style='padding:8px 12px;background:#fff;border:1px solid #e2e8f0;color:#64748b;font-size:13px;width:90px'>" + label + "</td>"
    + "<td style='padding:8px 12px;background:#fff;border:1px solid #e2e8f0;color:#0f172a;font-size:13px;font-weight:600'>" + valor + "</td>"
    + "</tr>";
}

function formatHora12(h, m) {
  const ampm = h >= 12 ? "PM" : "AM";
  const h12  = h % 12 || 12;
  return h12 + ":" + String(m).padStart(2, "0") + " " + ampm;
}

function respuesta(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// ── Función de prueba (ejecuta desde el editor para verificar) ────────
function testCrearCita() {
  const datos = {
    nombre:   "Paciente Test",
    telefono: "55 1234 5678",
    servicio: "Limpieza Dental",
    fecha:    "10 / 06 / 2026",
    hora:     "10:00",
    doctor:   "Dra. María Fernández",
  };

  const resultado = doPost({ postData: { contents: JSON.stringify(datos) } });
  Logger.log(resultado.getContent());
}
