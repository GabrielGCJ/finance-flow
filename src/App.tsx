import { ArrowUpRight, CircleDollarSign, ShieldCheck, Sparkles } from 'lucide-react'
import './App.css'

function App() {
  return (
    <main className="welcome-screen">
      <header className="welcome-header">
        <a className="brand-lockup" href="#inicio" aria-label="FinanceFlow, início">
          <span className="brand-symbol"><CircleDollarSign size={21} strokeWidth={2.1} /></span>
          <span>finance<span>flow</span></span>
        </a>
        <span className="local-note"><ShieldCheck size={15} /> Privado por padrão</span>
      </header>

      <section className="welcome-content" id="inicio">
        <div className="welcome-copy">
          <span className="welcome-eyebrow"><Sparkles size={14} /> FINANÇAS PESSOAIS, EM FLUXO</span>
          <h1>Mais clareza<br />para o seu <em>dinheiro.</em></h1>
          <p>Uma nova forma de acompanhar suas escolhas financeiras, organizar prioridades e avançar com confiança.</p>
          <div className="welcome-principles">
            <span><i /> Clareza no dia a dia</span>
            <span><i /> Decisões com intenção</span>
            <span><i /> Seu ritmo, seus planos</span>
          </div>
        </div>

        <div className="welcome-art" aria-hidden="true">
          <div className="orbit orbit-outer" />
          <div className="orbit orbit-inner" />
          <div className="flow-core"><CircleDollarSign size={72} strokeWidth={1.15} /></div>
          <div className="flow-chip chip-top"><span className="chip-dot" /> Controle</div>
          <div className="flow-chip chip-side"><ArrowUpRight size={15} /> Progresso</div>
          <div className="flow-chip chip-bottom">Seu dinheiro, em movimento</div>
        </div>
      </section>

      <footer className="welcome-footer">
        <span>FINANCEFLOW <b>·</b> ORGANIZAÇÃO FINANCEIRA PESSOAL</span>
        <span>Um passo de cada vez</span>
      </footer>
    </main>
  )
}

export default App
