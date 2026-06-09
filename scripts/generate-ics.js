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

function buildICS(jogos, calName) {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Copa do Mundo 2026//PT',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${calName}`,
    'X-WR-TIMEZONE:UTC',
    'REFRESH-INTERVAL;VALUE=DURATION:P1W',
    'X-PUBLISHED-TTL:P1W',
  ]
  for (const [i, j] of jogos.entries()) {
    lines.push(
      'BEGIN:VEVENT',
      foldICS(`UID:wc26-${i + 1}@copa2026.app`),
      foldICS(`SUMMARY:${escapeICS(j.Titulo)}`),
      foldICS(`DTSTART:${toICSDate(j.DataHora)}`),
      foldICS(`DTEND:${toICSDate(addHours(j.DataHora, 2))}`),
      foldICS(`LOCATION:${escapeICS(j.Estadio)}`),
      foldICS(`DESCRIPTION:${escapeICS(j.Descricao)}`),
      'END:VEVENT'
    )
  }
  lines.push('END:VCALENDAR')
  return lines.join('\r\n')
}

const all    = data.jogos
const brasil = data.jogos.filter(j => j.Pais1.includes('Brasil') || j.Pais2.includes('Brasil'))

const dest = join(__dirname, '../public')
writeFileSync(join(dest, 'copa26.ics'),        buildICS(all,    'Copa26'))
writeFileSync(join(dest, 'copa26-brasil.ics'), buildICS(brasil, 'Brasil 2026'))

console.log(`✓ copa26.ics        — ${all.length} jogos`)
console.log(`✓ copa26-brasil.ics — ${brasil.length} jogos`)
