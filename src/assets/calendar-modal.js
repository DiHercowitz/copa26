// calendar-modal.js

// ── APPS ──────────────────────────────────────────────────────
const CALENDAR_APPS = [
  {
    id:   "google",
    name: "Google Calendar",
    desc: "Abre no navegador",
    icon: `<svg width="22" height="22" viewBox="0 0 48 48">
      <path fill="#4285F4" d="M24 20v8h11.3c-.5 2.6-2.9 7.6-11.3 7.6-6.8
      0-12.4-5.6-12.4-12.6S17.2 10.4 24 10.4c3.9 0 6.5 1.6 8
      3l5.4-5.2C34.2 5.1 29.5 3 24 3 12.4 3 12.4 12.4 3 24s9.4 21 21
      21c12.1 0 20.1-8.5 20.1-20.5 0-1.4-.1-2.4-.3-3.5H24z"/>
    </svg>`,
  },
  {
    id:   "outlook",
    name: "Outlook",
    desc: "Microsoft / Office 365",
    icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="#0078d4">
      <path d="M2 6l10-2 10 2v12l-10 2L2 18V6z" opacity=".3"/>
      <path d="M12 4L2 6v12l10 2 10-2V6L12 4zm8 13.3l-8
      1.6-8-1.6V6.7l8-1.6 8 1.6v10.6z"/>
    </svg>`,
  },
  {
    id:   "apple",
    name: "Apple Calendar",
    desc: "iPhone, iPad, Mac",
    icon: `<svg width="22" height="22" viewBox="0 0 24 24">
      <rect width="24" height="24" rx="5" fill="#FF3B30"/>
      <path d="M3 9h18" stroke="#fff" stroke-width="1.5"/>
      <rect x="7"  y="13" width="2" height="2" rx=".5" fill="#fff"/>
      <rect x="11" y="13" width="2" height="2" rx=".5" fill="#fff"/>
      <rect x="15" y="13" width="2" height="2" rx=".5" fill="#fff"/>
      <rect x="7"  y="17" width="2" height="2" rx=".5" fill="#fff"/>
      <rect x="11" y="17" width="2" height="2" rx=".5" fill="#fff"/>
      <path d="M8 2v3M16 2v3" stroke="#fff"
        stroke-width="1.5" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id:   "ics",
    name: "Outro app",
    desc: "Abrir arquivo .ics",
    icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" stroke-width="1.5">
      <path d="M12 3v13m0 0l-4-4m4 4l4-4"/>
      <path d="M3 17v2a2 2 0 002 2h14a2 2 0 002-2v-2"/>
    </svg>`,
  },
]

// ── WEBCAL / SUBSCRIBE ────────────────────────────────────────
function icsHostedUrl(brasil) {
  const { protocol, hostname, port } = window.location
  if (protocol !== "http:" && protocol !== "https:") return null
  const portStr = port ? `:${port}` : ""
  const file = brasil ? "copa26-brasil.ics" : "copa26.ics"
  return `${protocol}//${hostname}${portStr}/${file}`
}

function selectedCountries() {
  return document.querySelector('input[name="countries"]:checked')?.value ?? "all"
}

function addToCalendar(app) {
  const brasil    = selectedCountries() === "br"
  const hostedUrl = icsHostedUrl(brasil)

  // ── Google Calendar ────────────────────────────────────────
  if (app === "google") {
    if (hostedUrl) {
      const webcal = hostedUrl.replace(/^https?:/, "webcal:")
      window.open(
        `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(webcal)}`,
        "_blank"
      )
    } else {
      fallback(app)
    }
    return
  }

  // ── Outlook ────────────────────────────────────────────────
  if (app === "outlook") {
    if (hostedUrl) {
      window.open(
        `https://outlook.live.com/owa/?path=/calendar/action/compose&rru=addsubscription&url=${encodeURIComponent(hostedUrl)}`,
        "_blank"
      )
    } else {
      fallback(app)
    }
    return
  }

  // ── Apple Calendar + genérico (webcal://) ──────────────────
  if (hostedUrl) {
    // webcal:// abre o Calendar diretamente sem download
    window.location.href = hostedUrl.replace(/^https?:/, "webcal:")
    return
  }

  // ── Fallback: Web Share API → blob URL ─────────────────────
  fallback(app)
}

// ── FALLBACK (Web Share API ou blob) ──────────────────────────
function fallback(app) {
  const brasil = selectedCountries() === "br"
  const blob = new Blob([generateICS(brasil)], { type: "text/calendar;charset=utf-8" })
  const name = brasil ? "Copa26-Brasil.ics" : "Copa26.ics"
  const file = new File([blob], name, { type: "text/calendar;charset=utf-8" })
  let canShare = false
  try { canShare = navigator.canShare?.({ files: [file] }) === true } catch {}
  if (canShare) {
    navigator.share({ files: [file], title: "Copa do Mundo 2026" })
      .catch(err => { if (err.name !== "AbortError") openBlob(blob, app) })
    return
  }
  openBlob(blob, app)
}

function openBlob(blob, app) {
  const url = URL.createObjectURL(blob)
  const a   = Object.assign(document.createElement("a"), { href: url })
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
  if (app === "google") {
    setTimeout(
      () => window.open("https://calendar.google.com/calendar/r/settings/import", "_blank"),
      400
    )
  }
}

// ── ICS (gerado em memória p/ fallback) ───────────────────────
import scheduleData from "./lib/wc26schedule.json"

function addHours(iso, h) {
  return new Date(new Date(iso).getTime() + h * 3_600_000).toISOString()
}
function toICSDate(iso) {
  return iso.replace(/[-:]/g, "").replace(/\.\d{3}/, "")
}
function escapeICS(str) {
  return (str ?? "")
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\n/g, "\\n")
}
function foldICS(line) {
  if (line.length <= 75) return line
  let out = ""
  while (line.length > 75) { out += line.slice(0, 75) + "\r\n "; line = line.slice(75) }
  return out + line
}

function generateICS(brasil = false) {
  const calName = brasil ? "Brasil 2026" : "Copa26"
  const jogos   = brasil
    ? scheduleData.jogos.filter(j => j.Pais1.includes("Brasil") || j.Pais2.includes("Brasil"))
    : scheduleData.jogos
  const lines = [
    "BEGIN:VCALENDAR", "VERSION:2.0",
    "PRODID:-//Copa do Mundo 2026//PT",
    "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    `X-WR-CALNAME:${calName}`, "X-WR-TIMEZONE:UTC",
  ]
  for (const [i, j] of jogos.entries()) {
    const inicio = j.DataHora
    const fim    = addHours(inicio, 2)
    lines.push(
      "BEGIN:VEVENT",
      foldICS(`UID:wc26-${i + 1}@copa2026.app`),
      foldICS(`SUMMARY:${escapeICS(j.Titulo)}`),
      foldICS(`DTSTART:${toICSDate(inicio)}`),
      foldICS(`DTEND:${toICSDate(fim)}`),
      foldICS(`LOCATION:${escapeICS(j.Estadio)}`),
      foldICS(`DESCRIPTION:${escapeICS(j.Descricao)}`),
      "END:VEVENT"
    )
  }
  lines.push("END:VCALENDAR")
  return lines.join("\r\n")
}

// ── ESTILOS ───────────────────────────────────────────────────
function injectModalStyles() {
  if (document.getElementById("cal-modal-styles")) return
  const style = document.createElement("style")
  style.id = "cal-modal-styles"
  style.textContent = `
    .cal-overlay {
      position:fixed; inset:0; z-index:9999;
      background:rgba(0,0,0,0.55);
      display:flex; align-items:center; justify-content:center;
      padding:16px; animation:cal-fade-in 0.15s ease;
    }
    @keyframes cal-fade-in { from{opacity:0} to{opacity:1} }
    .cal-modal {
      background:#fff; color:#111; border-radius:20px;
      padding:28px 24px 24px; width:100%; max-width:420px;
      box-shadow:0 24px 64px rgba(0,0,0,.25);
      animation:cal-slide-up 0.2s ease; position:relative;
    }
    @keyframes cal-slide-up {
      from{transform:translateY(16px);opacity:0}
      to{transform:translateY(0);opacity:1}
    }
    .cal-modal h2 { font-size:18px; font-weight:700; margin:0 0 4px; color:#111; }
    .cal-modal .cal-subtitle { font-size:13px; color:#666; margin:0 0 20px; }
    .cal-app-grid {
      display:grid; grid-template-columns:1fr 1fr;
      gap:10px; margin-bottom:16px;
    }
    .cal-app-btn {
      display:flex; align-items:center; gap:12px;
      padding:14px; border:1.5px solid #e5e7eb; border-radius:12px;
      background:#fff; cursor:pointer; text-align:left;
      transition:border-color .12s,background .12s,transform .1s;
    }
    .cal-app-btn:hover  { background:#f9f9f9; transform:scale(1.02); }
    .cal-app-btn:active { transform:scale(0.98); }
    .cal-app-btn.selected {
      border-color:#2563eb; background:#eff6ff; outline:none;
    }
    .cal-app-icon {
      width:38px; height:38px; border-radius:8px;
      display:flex; align-items:center; justify-content:center;
      background:#f3f4f6; flex-shrink:0;
    }
    .cal-app-name { font-size:13px; font-weight:600; color:#111; }
    .cal-app-desc { font-size:11px; color:#888; margin-top:1px; }
    .cal-confirm-btn {
      width:100%; padding:15px; border:none; border-radius:12px;
      background:#2563eb; color:#fff; font-size:15px; font-weight:700;
      cursor:pointer; transition:background .15s, transform .1s;
      display:none;
    }
    .cal-confirm-btn:hover  { background:#1d4ed8; }
    .cal-confirm-btn:active { transform:scale(0.98); }
    .cal-confirm-btn.visible { display:block; animation:cal-fade-in 0.15s ease; }
    .cal-close {
      position:absolute; top:16px; right:16px;
      width:30px; height:30px; border-radius:50%;
      border:none; background:#f3f4f6; cursor:pointer;
      font-size:16px; color:#666;
      display:flex; align-items:center; justify-content:center;
    }
    .cal-close:hover { background:#e5e7eb; }
  `
  document.head.appendChild(style)
}

// ── RENDER ────────────────────────────────────────────────────
function renderModal() {
  const content = document.querySelector("#cal-overlay .cal-modal-content")
  if (!content) return
  content.innerHTML = `
    <h2>Onde adicionar?</h2>
    <p class="cal-subtitle">Selecione o app e toque em Adicionar.</p>
    <div class="cal-app-grid">
      ${CALENDAR_APPS.map(app => `
        <button class="cal-app-btn" data-app="${app.id}" onclick="calPickApp('${app.id}',this)">
          <div class="cal-app-icon">${app.icon}</div>
          <div>
            <div class="cal-app-name">${app.name}</div>
            <div class="cal-app-desc">${app.desc}</div>
          </div>
        </button>`).join("")}
    </div>
    <button id="cal-confirm-btn" class="cal-confirm-btn" onclick="calConfirm()">
      Adicionar jogos na agenda
    </button>
  `
}

// ── HANDLERS GLOBAIS ──────────────────────────────────────────
function calUpdateConfirmLabel() {
  const btn = document.getElementById("cal-confirm-btn")
  if (!btn || !btn.classList.contains("visible")) return
  const brasil = selectedCountries() === "br"
  btn.textContent = brasil ? "Adicionar 3 jogos do Brasil" : "Adicionar 72 jogos na agenda"
}

window.calPickApp = function(app, el) {
  document.querySelectorAll(".cal-app-btn").forEach(b => b.classList.remove("selected"))
  el.classList.add("selected")

  const btn = document.getElementById("cal-confirm-btn")
  if (btn) {
    btn.setAttribute("data-app", app)
    btn.classList.add("visible")
    calUpdateConfirmLabel()
  }
}

window.calConfirm = function() {
  const btn = document.getElementById("cal-confirm-btn")
  const app = btn?.getAttribute("data-app")
  if (!app) return

  btn.textContent = "Adicionando…"
  btn.disabled = true

  addToCalendar(app)
  setTimeout(closeCalModal, 800)
}

window.closeCalModal = function() {
  document.getElementById("cal-overlay")?.remove()
}

// ── OPEN ──────────────────────────────────────────────────────
export function openCalendarModal() {
  injectModalStyles()

  const overlay = document.createElement("div")
  overlay.id        = "cal-overlay"
  overlay.className = "cal-overlay"
  overlay.innerHTML = `
    <div class="cal-modal">
      <button class="cal-close" onclick="closeCalModal()">✕</button>
      <div class="cal-modal-content"></div>
    </div>
  `
  overlay.addEventListener("click", e => { if (e.target === overlay) closeCalModal() })
  document.body.appendChild(overlay)
  renderModal()
}
