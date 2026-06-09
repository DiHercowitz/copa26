import appLogo from './assets/jogos2026--logo.png'
import { openCalendarModal } from './assets/calendar-modal.js'
import './App.css'

function App() {
  return (
    <>

    <header className="px-6 pt-6 max-w mx-auto">
      <img src={appLogo} className="logo mx-auto" alt="" />
    </header>
    <main className="px-6 pt-4 max-w mx-auto">
      <button
        className="cta-adicionar text-2xl w-full rounded-xl px-8 py-4"
        onClick={openCalendarModal}
      >
        Adicionar jogos <span> na sua agenda </span>
      </button>
    </main>


    </>
  )
}

export default App