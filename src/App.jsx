
// src/App.jsx
import { openCalendarModal } from "./assets/calendar-modal.js"

function App() {
  return (
    <div>
      <button
        className="cta-adicionar"
        onClick={openCalendarModal}
      >
        Adicionar jogos ao calendáriooooo
      </button>
    </div>
  )
}

export default App

