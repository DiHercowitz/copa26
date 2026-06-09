import headerVideo from './assets/torcida-br.mp4'
import { openCalendarModal } from './assets/calendar-modal.js'
import './App.css'

function App() {
  return (
    <>
    <header className="header--wc26">
      <div className="logo" />
      <video autoPlay muted loop playsInline className="bg-video">
        <source src={headerVideo} type="video/mp4" />
      </video>
    </header>

    <main className="px-6 pt-4 max-w mx-auto">

<ul className="flex gap-3 list-none p-0 m-0">
  <li>
    <input type="radio" id="countries_all" name="countries" value="all" defaultChecked className="peer/all hidden" />
    <label
      htmlFor="countries_all"
      className="cursor-pointer px-5 py-2.5 rounded-full border border-white/20 bg-white/5 text-sm font-medium text-white/60 transition-all duration-200 peer-checked/all:bg-white peer-checked/all:text-black peer-checked/all:border-white"
    >
      🌎 Todos os jogos
    </label>
  </li>
  <li>
    <input type="radio" id="countries_br" name="countries" value="br" className="peer/br hidden" />
    <label
      htmlFor="countries_br"
      className="cursor-pointer px-5 py-2.5 rounded-full border border-white/20 bg-white/5 text-sm font-medium text-white/60 transition-all duration-200 peer-checked/br:bg-white peer-checked/br:text-black peer-checked/br:border-white"
    >
      🇧🇷 Somente Brasil
    </label>
  </li>
</ul>
       
      <button
        className="cta-adicionar text-2xl w-full rounded-xl px-8 py-4"
        onClick={openCalendarModal}
      >
        Adicionar <span> na sua agenda </span>
      </button>
    </main>


    </>
  )
}

export default App