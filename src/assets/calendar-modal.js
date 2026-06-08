// calendar-modal.js

import EVENTS from "./events.js" 


// Depende de: events.js + API Anthropic para tradução

// ── IDIOMAS DISPONÍVEIS ──────────────────────────────────────
const LANGUAGES = [
  { code: "pt", flag: "🇧🇷", name: "Português" },
  { code: "en", flag: "🇺🇸", name: "English" },
  { code: "es", flag: "🇪🇸", name: "Español" },
  { code: "fr", flag: "🇫🇷", name: "Français" },
  { code: "de", flag: "🇩🇪", name: "Deutsch" },
  { code: "it", flag: "🇮🇹", name: "Italiano" },
  { code: "nl", flag: "🇳🇱", name: "Nederlands" },
  { code: "ja", flag: "🇯🇵", name: "日本語" },
  { code: "ar", flag: "🇸🇦", name: "العربية" },
  { code: "zh", flag: "🇨🇳", name: "中文" },
];

// ── APPS DE CALENDÁRIO ───────────────────────────────────────
const CALENDAR_APPS = [
  {
    id:   "google",
    name: "Google Calendar",
    desc: "Abre no navegador",
    icon: `<svg width="22" height="22" viewBox="0 0 48 48">
      <path fill="#4285F4" d="M24 20v8h11.3c-.5 2.6-2.9 7.6-11.3 7.6-6.8
      0-12.4-5.6-12.4-12.6S17.2 10.4 24 10.4c3.9 0 6.5 1.6 8
      3l5.4-5.2C34.2 5.1 29.5 3 24 3 12.4 3 3 12.4 3 24s9.4 21 21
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
    desc: "Baixar arquivo .ics",
    icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" stroke-width="1.5">
      <path d="M12 3v13m0 0l-4-4m4 4l4-4"/>
      <path d="M3 17v2a2 2 0 002 2h14a2 2 0 002-2v-2"/>
    </svg>`,
  },
];

// ── ESTADO ────────────────────────────────────────────────────
let modalState = {
  step:     1,        // 1 = idioma, 2 = app
  langCode: "pt",
  app:      null,
  translatedEvents: null,
};

// ── TRADUÇÃO VIA CLAUDE API ───────────────────────────────────
async function translateEvents(events, targetLang) {
  if (targetLang === "pt") return events; // já é português, sem custo

  // Monta payload com só os textos que precisam de tradução
  const payload = events.map(ev => ({
    id:    ev.id,
    title: `${ev.emoji1} ${ev.team1} x ${ev.emoji2} ${ev.team2}`,
    venue: ev.venue,
    notes: ev.notes,
  }));

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model:      "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system: `You are a translator. Translate the fields "venue" and "notes"
               of each event JSON to language code "${targetLang}".
               Keep team names, emoji and the "title" field exactly as-is.
               Return ONLY a valid JSON array, no markdown, no explanation.`,
      messages: [{
        role:    "user",
        content: JSON.stringify(payload),
      }],
    }),
  });

  const data  = await res.json();
  const raw   = data.content?.[0]?.text ?? "[]";
  const clean = raw.replace(/```json|```/g, "").trim();
  const translated = JSON.parse(clean);

  // Mescla os textos traduzidos de volta nos eventos originais
  return events.map(ev => {
    const tr = translated.find(t => t.id === ev.id) ?? {};
    return {
      ...ev,
      titleFormatted: tr.title ?? `${ev.emoji1} ${ev.team1} x ${ev.emoji2} ${ev.team2}`,
      venue:          tr.venue ?? ev.venue,
      notes:          tr.notes ?? ev.notes,
    };
  });
}

// ── GERAÇÃO DE URLs / .ICS ────────────────────────────────────
function toGCalDate(isoString) {
  // "2026-06-13T22:00:00Z" → "20260613T220000Z"
  return isoString.replace(/[-:]/g, "").replace(".000", "");
}

function buildGoogleURL(ev) {
  const title = ev.titleFormatted
    ?? `${ev.emoji1} ${ev.team1} x ${ev.emoji2} ${ev.team2}`;
  return (
    "https://calendar.google.com/calendar/render?action=TEMPLATE"
    + `&text=${encodeURIComponent(title)}`
    + `&dates=${toGCalDate(ev.inicio)}/${toGCalDate(ev.fim)}`
    + `&details=${encodeURIComponent(ev.notes ?? "")}`
    + `&location=${encodeURIComponent(ev.venue ?? "")}`
  );
}

function buildOutlookURL(ev) {
  const title = ev.titleFormatted
    ?? `${ev.emoji1} ${ev.team1} x ${ev.emoji2} ${ev.team2}`;
  return (
    "https://outlook.live.com/calendar/0/deeplink/compose"
    + "?path=/calendar/action/compose&rru=addevent"
    + `&subject=${encodeURIComponent(title)}`
    + `&startdt=${ev.inicio}`
    + `&enddt=${ev.fim}`
    + `&body=${encodeURIComponent(ev.notes ?? "")}`
    + `&location=${encodeURIComponent(ev.venue ?? "")}`
  );
}

function generateICS(events) {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Copa 2026//PT",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
  ];

  events.forEach(ev => {
    const title = ev.titleFormatted
      ?? `${ev.emoji1} ${ev.team1} x ${ev.emoji2} ${ev.team2}`;
    lines.push(
      "BEGIN:VEVENT",
      `UID:${ev.id}@copa2026.app`,
      `SUMMARY:${title}`,
      `DTSTART:${toGCalDate(ev.inicio)}`,
      `DTEND:${toGCalDate(ev.fim)}`,
      `LOCATION:${ev.venue ?? ""}`,
      `DESCRIPTION:${(ev.notes ?? "").replace(/\n/g, "\\n")}`,
      "END:VEVENT"
    );
  });

  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}

function downloadICS(events, filename = "copa2026.ics") {
  const blob = new Blob([generateICS(events)], { type: "text/calendar" });
  const url  = URL.createObjectURL(blob);
  const a    = Object.assign(document.createElement("a"), {
    href: url, download: filename,
  });
  a.click();
  URL.revokeObjectURL(url);
}

function addToApp(app, events) {
  if (app === "google") {
    events.forEach((ev, i) => {
      setTimeout(() => window.open(buildGoogleURL(ev), "_blank"), i * 600);
    });
    return;
  }
  if (app === "outlook") {
    events.forEach((ev, i) => {
      setTimeout(() => window.open(buildOutlookURL(ev), "_blank"), i * 600);
    });
    return;
  }
  // apple ou ics → .ics file
  downloadICS(events);
}

// ── MODAL HTML ────────────────────────────────────────────────
function injectModalStyles() {
  if (document.getElementById("cal-modal-styles")) return;
  const style = document.createElement("style");
  style.id = "cal-modal-styles";
  style.textContent = `
    .cal-overlay {
      position: fixed; inset: 0; z-index: 9999;
      background: rgba(0,0,0,0.55);
      display: flex; align-items: center; justify-content: center;
      padding: 16px;
      animation: cal-fade-in 0.15s ease;
    }
    @keyframes cal-fade-in {
      from { opacity: 0; } to { opacity: 1; }
    }
    .cal-modal {
      background: #fff; color: #111;
      border-radius: 20px;
      padding: 28px 24px 24px;
      width: 100%; max-width: 420px;
      box-shadow: 0 24px 64px rgba(0,0,0,0.25);
      animation: cal-slide-up 0.2s ease;
    }
    @keyframes cal-slide-up {
      from { transform: translateY(16px); opacity: 0; }
      to   { transform: translateY(0);    opacity: 1; }
    }
    .cal-modal h2 {
      font-size: 18px; font-weight: 700;
      margin: 0 0 4px; color: #111;
    }
    .cal-modal .cal-subtitle {
      font-size: 13px; color: #666; margin: 0 0 20px;
    }
    .cal-lang-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
      gap: 8px; margin-bottom: 20px;
    }
    .cal-lang-btn {
      display: flex; flex-direction: column;
      align-items: center; gap: 4px;
      padding: 10px 6px;
      border: 1.5px solid #e5e7eb;
      border-radius: 10px;
      background: #fff; cursor: pointer;
      font-size: 12px; color: #333;
      transition: border-color 0.12s, background 0.12s;
    }
    .cal-lang-btn:hover { background: #f5f5f5; }
    .cal-lang-btn.selected {
      border-color: #2563eb;
      background: #eff6ff;
      color: #1d4ed8;
      font-weight: 600;
    }
    .cal-lang-flag { font-size: 22px; line-height: 1; }
    .cal-app-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px; margin-bottom: 20px;
    }
    .cal-app-btn {
      display: flex; align-items: center; gap: 12px;
      padding: 14px; border: 1.5px solid #e5e7eb;
      border-radius: 12px; background: #fff;
      cursor: pointer; text-align: left;
      transition: border-color 0.12s, background 0.12s;
    }
    .cal-app-btn:hover { background: #f9f9f9; }
    .cal-app-btn.selected {
      border-color: #2563eb; background: #eff6ff;
    }
    .cal-app-icon {
      width: 38px; height: 38px; border-radius: 8px;
      display: flex; align-items: center; justify-content: center;
      background: #f3f4f6; flex-shrink: 0;
    }
    .cal-app-name  { font-size: 13px; font-weight: 600; color: #111; }
    .cal-app-desc  { font-size: 11px; color: #888; margin-top: 1px; }
    .cal-footer {
      display: flex; gap: 10px; align-items: center;
    }
    .cal-btn-back {
      flex-shrink: 0; padding: 12px 16px;
      border: 1.5px solid #e5e7eb; border-radius: 10px;
      background: #fff; cursor: pointer; font-size: 13px;
      color: #666; font-weight: 500;
      transition: background 0.12s;
    }
    .cal-btn-back:hover { background: #f5f5f5; }
    .cal-btn-primary {
      flex: 1; padding: 13px;
      background: #2563eb; color: #fff;
      border: none; border-radius: 10px;
      font-size: 14px; font-weight: 600;
      cursor: pointer;
      transition: background 0.12s, opacity 0.12s;
    }
    .cal-btn-primary:hover { background: #1d4ed8; }
    .cal-btn-primary:disabled {
      opacity: 0.4; cursor: not-allowed;
    }
    .cal-btn-primary.loading {
      opacity: 0.7; cursor: wait;
    }
    .cal-steps {
      display: flex; gap: 6px;
      justify-content: center; margin-bottom: 20px;
    }
    .cal-step-dot {
      width: 6px; height: 6px; border-radius: 50%;
      background: #e5e7eb; transition: background 0.2s;
    }
    .cal-step-dot.active { background: #2563eb; }
    .cal-close {
      position: absolute; top: 16px; right: 16px;
      width: 30px; height: 30px; border-radius: 50%;
      border: none; background: #f3f4f6;
      cursor: pointer; font-size: 16px; color: #666;
      display: flex; align-items: center; justify-content: center;
    }
    .cal-close:hover { background: #e5e7eb; }
    .cal-modal { position: relative; }
  `;
  document.head.appendChild(style);
}

function renderStep1() {
  return `
    <h2>Em qual idioma?</h2>
    <p class="cal-subtitle">
      Os eventos serão traduzidos antes de salvar.
    </p>
    <div class="cal-steps">
      <div class="cal-step-dot active"></div>
      <div class="cal-step-dot"></div>
    </div>
    <div class="cal-lang-grid">
      ${LANGUAGES.map(l => `
        <button
          class="cal-lang-btn ${l.code === modalState.langCode ? "selected" : ""}"
          data-code="${l.code}"
          onclick="calSelectLang('${l.code}', this)"
        >
          <span class="cal-lang-flag">${l.flag}</span>
          <span>${l.name}</span>
        </button>
      `).join("")}
    </div>
    <div class="cal-footer">
      <button class="cal-btn-primary" onclick="calGoStep2()">
        Continuar →
      </button>
    </div>
  `;
}

function renderStep2() {
  return `
    <h2>Onde adicionar?</h2>
    <p class="cal-subtitle">Escolha seu app de calendário.</p>
    <div class="cal-steps">
      <div class="cal-step-dot"></div>
      <div class="cal-step-dot active"></div>
    </div>
    <div class="cal-app-grid">
      ${CALENDAR_APPS.map(app => `
        <button
          class="cal-app-btn ${modalState.app === app.id ? "selected" : ""}"
          data-app="${app.id}"
          onclick="calSelectApp('${app.id}', this)"
        >
          <div class="cal-app-icon">${app.icon}</div>
          <div>
            <div class="cal-app-name">${app.name}</div>
            <div class="cal-app-desc">${app.desc}</div>
          </div>
        </button>
      `).join("")}
    </div>
    <div class="cal-footer">
      <button class="cal-btn-back" onclick="calGoStep1()">← Voltar</button>
      <button
        class="cal-btn-primary"
        id="cal-confirm-btn"
        onclick="calConfirm()"
        ${modalState.app ? "" : "disabled"}
      >
        Adicionar eventos
      </button>
    </div>
  `;
}

function renderModal() {
  const overlay = document.getElementById("cal-overlay");
  const content = overlay.querySelector(".cal-modal-content");
  content.innerHTML =
    modalState.step === 1 ? renderStep1() : renderStep2();
}

// ── FUNÇÕES GLOBAIS (chamadas pelo onclick inline) ─────────────
window.calSelectLang = function(code, el) {
  modalState.langCode = code;
  document.querySelectorAll(".cal-lang-btn")
    .forEach(b => b.classList.remove("selected"));
  el.classList.add("selected");
};

window.calSelectApp = function(app, el) {
  modalState.app = app;
  document.querySelectorAll(".cal-app-btn")
    .forEach(b => b.classList.remove("selected"));
  el.classList.add("selected");
  const btn = document.getElementById("cal-confirm-btn");
  if (btn) btn.disabled = false;
};

window.calGoStep2 = function() {
  modalState.step = 2;
  renderModal();
};

window.calGoStep1 = function() {
  modalState.step = 1;
  renderModal();
};

window.calConfirm = async function() {
  if (!modalState.app) return;

  const btn = document.getElementById("cal-confirm-btn");
  btn.disabled  = true;
  btn.textContent = "Traduzindo...";
  btn.classList.add("loading");

  try {
    // 1. Traduz os eventos para o idioma escolhido
    const translated = await translateEvents(EVENTS, modalState.langCode);
    modalState.translatedEvents = translated;

    btn.textContent = "Adicionando...";

    // 2. Adiciona no app escolhido
    addToApp(modalState.app, translated);

    // 3. Fecha o modal
    closeCalModal();

  } catch (err) {
    console.error("Erro ao traduzir/adicionar:", err);
    btn.textContent  = "Erro — tente novamente";
    btn.disabled     = false;
    btn.classList.remove("loading");
  }
};

window.closeCalModal = function() {
  const overlay = document.getElementById("cal-overlay");
  if (overlay) overlay.remove();
};

// ── FUNÇÃO PRINCIPAL — chame esta no botão ────────────────────
function openCalendarModal() {
  injectModalStyles();

  // Reset estado
  modalState = { step: 1, langCode: "pt", app: null, translatedEvents: null };

  // Cria o overlay
  const overlay = document.createElement("div");
  overlay.id        = "cal-overlay";
  overlay.className = "cal-overlay";
  overlay.innerHTML = `
    <div class="cal-modal">
      <button class="cal-close" onclick="closeCalModal()">✕</button>
      <div class="cal-modal-content"></div>
    </div>
  `;

  // Fecha ao clicar fora
  overlay.addEventListener("click", e => {
    if (e.target === overlay) closeCalModal();
  });

  document.body.appendChild(overlay);
  renderModal();
}

// ── BIND NO BOTÃO ─────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  const ctaBtn = document.querySelector(".cta-adicionar");
  if (ctaBtn) ctaBtn.addEventListener("click", openCalendarModal);
});


export { openCalendarModal }