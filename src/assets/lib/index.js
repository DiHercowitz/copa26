// index.js — como usar os 4 módulos juntos no App.jsx

// ── IMPORTS ───────────────────────────────────────────────────
import { translateSite }              from './translate-site.js'
import { translateCalendarEvents }    from './translate-calendar.js'
import { initLanguageSwitcher,
         setLanguage,
         onLanguageChange,
         getCurrentLanguage,
         LANGUAGES }                  from './language-switcher.js'
import { addEventsToApp,
         detectDefaultCalendarApp,
         CALENDAR_APPS }              from './calendar-picker.js'
import EVENTS                         from './events.js'

// ── EXEMPLO DE USO NO App.jsx ─────────────────────────────────

/*

import { useEffect, useState } from 'react'
import {
  initLanguageSwitcher, setLanguage,
  onLanguageChange, getCurrentLanguage, LANGUAGES
} from './lib/language-switcher.js'
import { translateCalendarEvents } from './lib/translate-calendar.js'
import { addEventsToApp, detectDefaultCalendarApp, CALENDAR_APPS } from './lib/calendar-picker.js'
import EVENTS from './lib/events.js'

function App() {

  const [lang, setLang]               = useState('pt')
  const [suggestion, setSuggestion]   = useState(null)
  const [selectedApp, setSelectedApp] = useState(null)
  const [step, setStep]               = useState(1)  // 1=idioma 2=app

  // 1. Detecta e aplica idioma no carregamento
  useEffect(() => {
    initLanguageSwitcher().then(result => {
      setLang(result.code)
      if (result.suggested) setSuggestion(result)
    })

    // Escuta trocas de idioma feitas em qualquer lugar
    onLanguageChange(code => setLang(code))
  }, [])

  // 2. Usuário troca o idioma manualmente
  async function handleSetLanguage(code) {
    await setLanguage(code)
    setLang(code)
  }

  // 3. Usuário clica no botão CTA → abre o modal (step 1)
  function handleCtaClick() {
    setStep(1)
    // abre seu modal aqui
  }

  // 4. Usuário confirma idioma no modal → vai pro step 2
  async function handleConfirmLanguage(langCode) {
    await setLanguage(langCode)
    setStep(2)
  }

  // 5. Usuário escolhe o app e confirma → traduz + adiciona
  async function handleConfirmApp(appId) {
    const translated = await translateCalendarEvents(EVENTS, lang)
    addEventsToApp(appId, translated)
  }

  return (
    <div>
      // Banner de sugestão de idioma
      {suggestion && (
        <div>
          <p>Traduzir para {suggestion.code}?</p>
          <button onClick={() => handleSetLanguage(suggestion.code)}>Sim</button>
          <button onClick={() => setSuggestion(null)}>Não</button>
        </div>
      )}

      // Seletor de idioma no header
      <select onChange={e => handleSetLanguage(e.target.value)} value={lang}>
        {LANGUAGES.map(l => (
          <option key={l.code} value={l.code}>{l.flag} {l.name}</option>
        ))}
      </select>

      // Botão CTA
      <button className="cta-adicionar" onClick={handleCtaClick}>
        Adicionar jogos ao calendário
      </button>
    </div>
  )
}

*/

export {
  translateSite,
  translateCalendarEvents,
  initLanguageSwitcher,
  setLanguage,
  onLanguageChange,
  getCurrentLanguage,
  LANGUAGES,
  addEventsToApp,
  detectDefaultCalendarApp,
  CALENDAR_APPS,
}
