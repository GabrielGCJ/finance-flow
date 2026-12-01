import { FileQuestion } from 'lucide-react'
import { Link } from 'react-router'
export function NotFoundPage() {
  return <div className="page-container not-found-page"><span className="not-found-icon"><FileQuestion size={24} /></span><span className="page-eyebrow">NAVEGAÇÃO</span><h2>Essa página não existe</h2><p>O endereço não corresponde a uma área do FinanceFlow.</p><Link className="primary-action link-action" to="/">Voltar à visão geral <span aria-hidden="true">↗</span></Link></div>
}
