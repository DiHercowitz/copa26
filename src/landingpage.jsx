import { openCalendarModal } from './assets/calendar-modal.js'
import logo from './assets/jogos2026--logo.png'
import './App.css'

function App() {
  return (
    <>
    <nav className="navbar">
      <div className="navbar__inner">
        <div className="navbar__brand">
          <img src={logo} alt="Jogos 2026" className="navbar__logo" />
          <span className="navbar__title">Jogos <strong>2026</strong></span>
        </div>
        <button className="navbar__cta" onClick={openCalendarModal}>
          + Adicionar na agenda
        </button>
      </div>
    </nav>

    <header className="header--wc26">
      <div className="logo" />
      <img className="bg-video" src="https://media.giphy.com/media/v1.Y2lkPWVjZjA1ZTQ3bmplcXRlM3hpcmV0ejN3b3d3MmozYmRveDBndzYydGltbGpjem50aCZlcD12MV9naWZzX3NlYXJjaCZjdD1n/TDTDXl9c9SDdSVPCLn/giphy.gif"/>
    </header>

    <main className="px-6 pt-4 max-w mx-auto">

        <ul className="flex justify-center gap-2 list-none">
          <li className="p-2">
            <input type="radio" id="countries_all" name="countries" value="all" defaultChecked/>
            <label htmlFor="countries_all"> Todos os jogos </label>
          </li>
          <li  className="p-2">
            <input type="radio" id="countries_br" name="countries" value="br"/>
            <label htmlFor="countries_br"> Somente jogos do Brasil </label>
          </li>
        </ul>
      <div class="text-center">         
        <button
          className="cta-adicionar text-2xl rounded-xl px-8 py-4"
          onClick={openCalendarModal}
        >
          Adicionar na sua agenda
        </button>
      </div>
    </main>


    </>
  )
}

export default App