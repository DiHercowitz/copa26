// translate-calendar.js
// Responsabilidade: traduzir o conteúdo dos eventos do calendário
// (título, local, descrição) para o idioma escolhido pelo usuário.

// ── CACHE ─────────────────────────────────────────────────────
const CACHE_KEY = 'calendar-translations'

function loadCache() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY) || '{}')
  } catch {
    return {}
  }
}

function saveCache(cache) {
  localStorage.setItem(CACHE_KEY, JSON.stringify(cache))
}

// ── CAMPOS QUE SÃO TRADUZIDOS ─────────────────────────────────
// title  → ex: "🇧🇷 Brasil x 🇲🇦 Marrocos" (mantém emojis e nomes)
// venue  → ex: "MetLife Stadium, Nova Jersey, EUA"
// notes  → curiosidades históricas sobre as seleções

// ── TRADUÇÃO VIA CLAUDE API ───────────────────────────────────
async function fetchCalendarTranslations(events, targetLang) {
  const cache    = loadCache()
  const cacheKey = `${targetLang}`

  if (cache[cacheKey]) return cache[cacheKey]

  // Envia só os campos que precisam de tradução
  const payload = events.map(ev => ({
    id:    ev.id,
    title: `${ev.emoji1} ${ev.team1} x ${ev.emoji2} ${ev.team2}`,
    venue: ev.venue,
    notes: ev.notes,
  }))

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model:      'claude-sonnet-4-20250514',
      max_tokens: 2000,
      system: `You are a sports event translator.
               Translate the "venue" and "notes" fields from Portuguese to language "${targetLang}".
               Rules:
               - Keep team names exactly as-is (do not translate "Brasil", "Marrocos", etc.)
               - Keep emojis exactly as-is
               - Keep the "title" field exactly as-is
               - Keep stadium names recognizable (translate surrounding words, not proper nouns)
               - Return ONLY a valid JSON array, no markdown, no explanation.`,
      messages: [{
        role:    'user',
        content: JSON.stringify(payload),
      }],
    }),
  })

  const data       = await res.json()
  const raw        = data.content?.[0]?.text ?? '[]'
  const clean      = raw.replace(/```json|```/g, '').trim()
  const translated = JSON.parse(clean)

  // Indexa por id para fácil acesso
  const result = {}
  translated.forEach(item => { result[item.id] = item })

  cache[cacheKey] = result
  saveCache(cache)

  return result
}

// ── FUNÇÃO PRINCIPAL ──────────────────────────────────────────
// Recebe o array de eventos e o idioma alvo.
// Retorna um novo array com os campos traduzidos.
// Os campos originais são preservados — só adiciona os traduzidos.
export async function translateCalendarEvents(events, targetLang) {
  // Português é o idioma original — retorna sem alteração
  if (targetLang === 'pt') {
    return events.map(ev => ({
      ...ev,
      titleTranslated: `${ev.emoji1} ${ev.team1} x ${ev.emoji2} ${ev.team2}`,
      venueTranslated: ev.venue,
      notesTranslated: ev.notes,
    }))
  }

  const translations = await fetchCalendarTranslations(events, targetLang)

  return events.map(ev => {
    const tr = translations[ev.id] ?? {}
    return {
      ...ev,
      titleTranslated: tr.title ?? `${ev.emoji1} ${ev.team1} x ${ev.emoji2} ${ev.team2}`,
      venueTranslated: tr.venue ?? ev.venue,
      notesTranslated: tr.notes ?? ev.notes,
    }
  })
}

// ── HELPER: traduz um único evento ────────────────────────────
export async function translateSingleEvent(event, targetLang) {
  const [translated] = await translateCalendarEvents([event], targetLang)
  return translated
}
