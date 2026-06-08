// language-switcher.js
// Responsabilidade: detectar o idioma do usuário, sugerir e permitir troca.
// Não faz tradução — chama translateSite() e translateCalendarEvents() quando necessário.

import { translateSite } from './translate-site.js'

// ── IDIOMAS DISPONÍVEIS ───────────────────────────────────────
// Adicione ou remova idiomas aqui conforme necessário.
export const LANGUAGES = [
  { code: 'pt', flag: '🇧🇷', name: 'Português',   native: 'Português'  },
  { code: 'en', flag: '🇺🇸', name: 'English',      native: 'English'    },
  { code: 'es', flag: '🇪🇸', name: 'Español',      native: 'Español'    },
  { code: 'fr', flag: '🇫🇷', name: 'Français',     native: 'Français'   },
  { code: 'de', flag: '🇩🇪', name: 'Deutsch',      native: 'Deutsch'    },
  { code: 'it', flag: '🇮🇹', name: 'Italiano',     native: 'Italiano'   },
  { code: 'nl', flag: '🇳🇱', name: 'Nederlands',   native: 'Nederlands' },
  { code: 'ja', flag: '🇯🇵', name: 'Japonês',      native: '日本語'      },
  { code: 'ko', flag: '🇰🇷', name: 'Coreano',      native: '한국어'      },
  { code: 'ar', flag: '🇸🇦', name: 'Árabe',        native: 'العربية'    },
  { code: 'zh', flag: '🇨🇳', name: 'Chinês',       native: '中文'        },
  { code: 'ru', flag: '🇷🇺', name: 'Russo',        native: 'Русский'    },
  { code: 'tr', flag: '🇹🇷', name: 'Türkçe',       native: 'Türkçe'     },
  { code: 'pl', flag: '🇵🇱', name: 'Polski',       native: 'Polski'     },
  { code: 'sv', flag: '🇸🇪', name: 'Sueco',        native: 'Svenska'    },
  { code: 'hi', flag: '🇮🇳', name: 'Hindi',        native: 'हिन्दी'      },
]

// ── MAPA: PAÍS → IDIOMA PREFERIDO ────────────────────────────
const COUNTRY_LANGUAGE = {
  BR: 'pt', PT: 'pt',
  US: 'en', GB: 'en', AU: 'en', NZ: 'en',
  ES: 'es', MX: 'es', AR: 'es', CO: 'es', CL: 'es', PE: 'es',
  FR: 'fr', BE: 'fr',
  DE: 'de', AT: 'de', CH: 'de',
  IT: 'it',
  NL: 'nl',
  JP: 'ja',
  KR: 'ko',
  SA: 'ar', AE: 'ar', EG: 'ar', MA: 'ar',
  CN: 'zh', TW: 'zh',
  RU: 'ru',
  TR: 'tr',
  PL: 'pl',
  SE: 'sv',
  IN: 'hi',
}

// ── STORAGE ───────────────────────────────────────────────────
const STORAGE_KEY = 'preferred-lang'

export function getSavedLanguage() {
  return localStorage.getItem(STORAGE_KEY)
}

export function saveLanguage(code) {
  localStorage.setItem(STORAGE_KEY, code)
}

// ── DETECÇÃO AUTOMÁTICA ───────────────────────────────────────
function getDeviceLanguage() {
  const lang = navigator.language || navigator.languages?.[0] || 'pt'
  return lang.split('-')[0]   // "pt-BR" → "pt"
}

async function getLocationLanguage() {
  try {
    const res  = await fetch('https://ipapi.co/json/')
    const data = await res.json()
    return COUNTRY_LANGUAGE[data.country_code] ?? null
  } catch {
    return null
  }
}

// Combina localização + idioma do device para decidir o melhor idioma
export async function detectBestLanguage() {
  const deviceLang   = getDeviceLanguage()
  const locationLang = await getLocationLanguage()

  // Dispositivo e localização concordam → alta confiança
  if (locationLang && locationLang === deviceLang) {
    return { code: locationLang, confidence: 'high' }
  }

  // Só a localização (ex: turista com celular estrangeiro)
  if (locationLang) {
    return { code: locationLang, confidence: 'medium' }
  }

  // Fallback: idioma do dispositivo
  return { code: deviceLang, confidence: 'low' }
}

// ── ESTADO ATUAL ──────────────────────────────────────────────
let currentLang = 'pt'

export function getCurrentLanguage() {
  return currentLang
}

export function getLanguageInfo(code) {
  return LANGUAGES.find(l => l.code === code) ?? LANGUAGES[0]
}

// ── TROCA DE IDIOMA ───────────────────────────────────────────
// Callbacks registrados — chamados quando o idioma muda
const onChangeCallbacks = []

export function onLanguageChange(callback) {
  onChangeCallbacks.push(callback)
}

export async function setLanguage(code) {
  if (code === currentLang) return

  currentLang = code
  saveLanguage(code)

  // 1. Traduz a interface do site
  await translateSite(code)

  // 2. Notifica todos os listeners registrados
  onChangeCallbacks.forEach(cb => cb(code))
}

// ── INICIALIZAÇÃO ─────────────────────────────────────────────
// Chame no carregamento da página.
// Retorna o idioma detectado para que o componente decida
// se mostra ou não o banner de sugestão.
export async function initLanguageSwitcher() {
  // 1. Usuário já escolheu antes — usa a preferência salva
  const saved = getSavedLanguage()
  if (saved) {
    currentLang = saved
    if (saved !== 'pt') await translateSite(saved)
    return { code: saved, suggested: false }
  }

  // 2. Detecta automaticamente
  const detected = await detectBestLanguage()
  currentLang = detected.code

  // 3. Se for português (padrão do site), não precisa fazer nada
  if (detected.code === 'pt') {
    return { code: 'pt', suggested: false }
  }

  // 4. Retorna a sugestão para o componente exibir o banner
  return {
    code:      detected.code,
    suggested: true,
    confidence: detected.confidence,
  }
}
