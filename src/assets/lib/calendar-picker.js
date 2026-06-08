// calendar-picker.js
// Responsabilidade: gerar os links/arquivos para cada app de calendário
// e adicionar os eventos no app escolhido pelo usuário.

// ── APPS DISPONÍVEIS ──────────────────────────────────────────
// Adicione novos apps aqui seguindo o mesmo formato.
export const CALENDAR_APPS = [
  {
    id:      'google',
    name:    'Google Calendar',
    desc:    'Abre no navegador',
    icon:    'google',
    handler: addToGoogle,
  },
  {
    id:      'outlook',
    name:    'Outlook',
    desc:    'Microsoft / Office 365',
    icon:    'outlook',
    handler: addToOutlook,
  },
  {
    id:      'apple',
    name:    'Apple Calendar',
    desc:    'iPhone, iPad, Mac',
    icon:    'apple',
    handler: addToAppleOrICS,
  },
  {
    id:      'ics',
    name:    'Outro app',
    desc:    'Baixar arquivo .ics',
    icon:    'download',
    handler: addToAppleOrICS,
  },
]

// ── HELPERS DE DATA ───────────────────────────────────────────
// "2026-06-13T22:00:00Z" → "20260613T220000Z" (formato Google Calendar)
function toGCalDate(iso) {
  return iso.replace(/[-:]/g, '').replace('.000', '')
}

// ── GOOGLE CALENDAR ───────────────────────────────────────────
function buildGoogleURL(ev) {
  const title = ev.titleTranslated
    ?? `${ev.emoji1} ${ev.team1} x ${ev.emoji2} ${ev.team2}`

  return (
    'https://calendar.google.com/calendar/render?action=TEMPLATE'
    + `&text=${encodeURIComponent(title)}`
    + `&dates=${toGCalDate(ev.inicio)}/${toGCalDate(ev.fim)}`
    + `&details=${encodeURIComponent(ev.notesTranslated ?? ev.notes ?? '')}`
    + `&location=${encodeURIComponent(ev.venueTranslated ?? ev.venue ?? '')}`
  )
}

function addToGoogle(events) {
  events.forEach((ev, i) => {
    setTimeout(() => window.open(buildGoogleURL(ev), '_blank'), i * 600)
  })
}

// ── OUTLOOK ───────────────────────────────────────────────────
function buildOutlookURL(ev) {
  const title = ev.titleTranslated
    ?? `${ev.emoji1} ${ev.team1} x ${ev.emoji2} ${ev.team2}`

  return (
    'https://outlook.live.com/calendar/0/deeplink/compose'
    + '?path=/calendar/action/compose&rru=addevent'
    + `&subject=${encodeURIComponent(title)}`
    + `&startdt=${ev.inicio}`
    + `&enddt=${ev.fim}`
    + `&body=${encodeURIComponent(ev.notesTranslated ?? ev.notes ?? '')}`
    + `&location=${encodeURIComponent(ev.venueTranslated ?? ev.venue ?? '')}`
  )
}

function addToOutlook(events) {
  events.forEach((ev, i) => {
    setTimeout(() => window.open(buildOutlookURL(ev), '_blank'), i * 600)
  })
}

// ── APPLE CALENDAR / .ICS ─────────────────────────────────────
function generateICS(events) {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Copa 2026//PT',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
  ]

  events.forEach(ev => {
    const title = ev.titleTranslated
      ?? `${ev.emoji1} ${ev.team1} x ${ev.emoji2} ${ev.team2}`
    const venue = ev.venueTranslated ?? ev.venue ?? ''
    const notes = (ev.notesTranslated ?? ev.notes ?? '').replace(/\n/g, '\\n')

    lines.push(
      'BEGIN:VEVENT',
      `UID:${ev.id}@copa2026.app`,
      `SUMMARY:${title}`,
      `DTSTART:${toGCalDate(ev.inicio)}`,
      `DTEND:${toGCalDate(ev.fim)}`,
      `LOCATION:${venue}`,
      `DESCRIPTION:${notes}`,
      'END:VEVENT'
    )
  })

  lines.push('END:VCALENDAR')
  return lines.join('\r\n')
}

function addToAppleOrICS(events, filename = 'copa2026.ics') {
  const blob = new Blob([generateICS(events)], { type: 'text/calendar' })
  const url  = URL.createObjectURL(blob)
  const a    = Object.assign(document.createElement('a'), {
    href: url, download: filename,
  })
  a.click()
  URL.revokeObjectURL(url)
}

// ── WEBCAL (assinar calendário — atualiza automaticamente) ────
// Requer que o .ics esteja hospedado em uma URL pública.
export function subscribeCalendar(publicICSUrl) {
  const webcalURL = publicICSUrl.replace('https://', 'webcal://')
  window.location = webcalURL
}

// ── FUNÇÃO PRINCIPAL ──────────────────────────────────────────
// Chame esta função passando o id do app e os eventos (já traduzidos).
// Ex: addEventsToApp('google', translatedEvents)
export function addEventsToApp(appId, events) {
  const app = CALENDAR_APPS.find(a => a.id === appId)

  if (!app) {
    console.error(`App de calendário desconhecido: ${appId}`)
    return
  }

  app.handler(events)
}

// ── HELPERS PARA O COMPONENTE DE UI ──────────────────────────
// Retorna o app que provavelmente o usuário usa
// baseado no sistema operacional detectado.
export function detectDefaultCalendarApp() {
  const ua = navigator.userAgent

  if (/iPhone|iPad|Mac/.test(ua)) return 'apple'
  if (/Android/.test(ua))         return 'google'
  if (/Windows/.test(ua))         return 'outlook'

  return 'google' // fallback
}
