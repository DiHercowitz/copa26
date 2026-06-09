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

      <ul className="filtro_paises">
        <li>
          <input type="radio" id="countries_all" name="countries" value="all" defaultChecked />
          <label htmlFor="countries_all"> Jogos de todos os países</label>
        </li>
        <li>
          <input type="radio" id="countries_br" name="countries" value="br" />
          <label htmlFor="countries_br"> Somente jogos do Brasil</label>
        </li>
      </ul>
 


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