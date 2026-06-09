import { readFileSync, writeFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const data = JSON.parse(
  readFileSync(join(__dirname, '../src/assets/lib/wc26schedule.json'), 'utf8')
)

function addHours(iso, h) {
  return new Date(new Date(iso).getTime() + h * 3_600_000).toISOString()
}
function toICSDate(iso) {
  return iso.replace(/[-:]/g, '').replace(/\.\d{3}/, '')
}
function escapeICS(str) {
  return (str ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n')
}
function foldICS(line) {
  if (line.length <= 75) return line
  let out = ''
  while (line.length > 75) { out += line.slice(0, 75) + '\r\n '; line = line.slice(75) }
  return out + line
}

const events = data.jogos.map((j, i) => ({
  id:       `wc26-${i + 1}`,
  titulo:   j.Titulo,
  inicio:   j.DataHora,
  fim:      addHours(j.DataHora, 2),
  estadio:  j.Estadio,
  descricao: j.Descricao,
}))

const lines = [
  'BEGIN:VCALENDAR',
  'VERSION:2.0',
  'PRODID:-//Copa do Mundo 2026//PT',
  'CALSCALE:GREGORIAN',
  'METHOD:PUBLISH',
  'X-WR-CALNAME:Copa26',
  'X-WR-TIMEZONE:UTC',
  'REFRESH-INTERVAL;VALUE=DURATION:P1W',
  'X-PUBLISHED-TTL:P1W',
]

for (const ev of events) {
  lines.push(
    'BEGIN:VEVENT',
    foldICS(`UID:${ev.id}@copa2026.app`),
    foldICS(`SUMMARY:${escapeICS(ev.titulo)}`),
    foldICS(`DTSTART:${toICSDate(ev.inicio)}`),
    foldICS(`DTEND:${toICSDate(ev.fim)}`),
    foldICS(`LOCATION:${escapeICS(ev.estadio)}`),
    foldICS(`DESCRIPTION:${escapeICS(ev.descricao)}`),
    'END:VEVENT'
  )
}
lines.push('END:VCALENDAR')

const dest = join(__dirname, '../public/copa26.ics')
writeFileSync(dest, lines.join('\r\n'))
console.log(`✓ copa26.ics gerado com ${events.length} eventos → public/copa26.ics`)
