// translate-site.js
// Responsabilidade: traduzir os textos estáticos da interface do site.
// Usa a API do Claude para tradução e cacheia o resultado no localStorage.

// ── TEXTOS DA INTERFACE ───────────────────────────────────────
// Adicione aqui qualquer string que aparece na UI do site.
export const UI_STRINGS = {
  heroTitle:       'Todos os jogos da Copa na sua agenda',
  heroSubtitle:    'direto no seu calendário',
  heroDescription: 'Todos os jogos da Copa no seu calendário com data, hora, local e curiosidades.',
  ctaButton:       'Incluir jogos no calendário',
  searchPlaceholder: 'Buscar seleção...',
  groupLabel:      'Grupo',
  addAllGroup:     'Adicionar todos do Grupo',
  addToCalendar:   'Adicionar à Agenda',
  added:           '✅ Adicionado!',
  curiosidades:    'Curiosidades históricas',
  scheduleNotConfirmed: 'Horário a confirmar',
  scheduleNotDefined:   'Horário a definir',
  knockoutStage:   'Fase Final — Mata-Mata',
  knockoutDesc:    'Adversários a definir após a fase de grupos.',
  toBeConfirmed:   'A definir',
  footerLine1:     'Copa do Mundo FIFA 2026 · EUA · Canadá · México · 11 Jun – 19 Jul 2026',
  footerLine2:     'Dados baseados no calendário oficial FIFA. Horários sujeitos a alteração.',
  footerLine3:     'Não é um produto oficial da FIFA.',
}

// ── CACHE ─────────────────────────────────────────────────────
const CACHE_KEY = 'site-translations'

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

// ── TRADUÇÃO VIA CLAUDE API ───────────────────────────────────
async function fetchTranslations(targetLang) {
  const cache = loadCache()

  // Já foi traduzido antes — retorna do cache
  if (cache[targetLang]) return cache[targetLang]

  const keys   = Object.keys(UI_STRINGS)
  const values = keys.map((k, i) => `${i + 1}. ${UI_STRINGS[k]}`).join('\n')

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model:      'claude-sonnet-4-20250514',
      max_tokens: 1000,
      system: `You are a professional UI translator.
               Translate the numbered list from Portuguese (pt-BR) to language code "${targetLang}".
               Return ONLY a JSON array of translated strings in the exact same order.
               No markdown, no explanation, no extra text.
               Preserve emojis, numbers, years, and proper nouns exactly.`,
      messages: [{ role: 'user', content: values }],
    }),
  })

  const data      = await res.json()
  const raw       = data.content?.[0]?.text ?? '[]'
  const clean     = raw.replace(/```json|```/g, '').trim()
  const translated = JSON.parse(clean)

  // Monta o objeto { chave: valor traduzido }
  const result = {}
  keys.forEach((k, i) => { result[k] = translated[i] ?? UI_STRINGS[k] })

  // Salva no cache
  cache[targetLang] = result
  saveCache(cache)

  return result
}

// ── APLICA AS TRADUÇÕES NO DOM ────────────────────────────────
// Coloca o atributo data-i18n="chave" nos elementos HTML que quer traduzir.
// Ex: <h1 data-i18n="heroTitle">Todos os jogos da Copa</h1>
export function applyTranslations(translations) {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n
    if (translations[key]) el.textContent = translations[key]
  })

  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.dataset.i18nPlaceholder
    if (translations[key]) el.placeholder = translations[key]
  })
}

// ── FUNÇÃO PRINCIPAL ──────────────────────────────────────────
// Chame esta função passando o código do idioma (ex: 'en', 'es', 'fr').
// Se lang = 'pt', apenas limpa as traduções (volta ao original).
export async function translateSite(lang) {
  if (lang === 'pt') {
    // Volta ao texto original
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.dataset.i18n
      if (UI_STRINGS[key]) el.textContent = UI_STRINGS[key]
    })
    return UI_STRINGS
  }

  const translations = await fetchTranslations(lang)
  applyTranslations(translations)
  return translations
}

// ── HELPER: retorna string traduzida para uso em JS ───────────
// Ex: const label = await getSiteString('addToCalendar', 'en')
export async function getSiteString(key, lang = 'pt') {
  if (lang === 'pt') return UI_STRINGS[key] ?? key
  const translations = await fetchTranslations(lang)
  return translations[key] ?? UI_STRINGS[key] ?? key
}
