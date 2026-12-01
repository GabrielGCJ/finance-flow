import { useState } from 'react'
import { Bell, ChevronDown, Menu, ShieldCheck } from 'lucide-react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Link } from 'react-router'
import { pageTitles } from '../../routes/routeConfig'

export function Header({ pathname, onMenuOpen }: { pathname: string; onMenuOpen: () => void }) {
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const title = pageTitles[pathname] ?? 'Página não encontrada'
  const currentDate = format(new Date(), "EEEE, d 'de' MMMM", { locale: ptBR })
  const capitalizedDate = currentDate.charAt(0).toLocaleUpperCase('pt-BR') + currentDate.slice(1)
  return <header className="app-header">
    <div className="header-leading">
      <button className="icon-button mobile-menu-trigger" type="button" onClick={onMenuOpen} aria-label="Abrir menu de navegação"><Menu size={20} /></button>
      <div className="header-title-wrap"><div className="breadcrumbs"><Link to="/">FinanceFlow</Link><span>/</span><span>{title}</span></div><h1>{title}</h1></div>
    </div>
    <div className="header-trailing">
      <time className="header-date" dateTime={format(new Date(), 'yyyy-MM-dd')}>{capitalizedDate}</time>
      <button className="icon-button notification-button" type="button" disabled title="Notificações disponíveis em breve" aria-label="Notificações — disponíveis em breve"><Bell size={18} /><span className="notification-dot" aria-hidden="true" /></button>
      <div className="header-profile-wrap">
        <button className="header-profile" type="button" onClick={() => setProfileMenuOpen(!profileMenuOpen)} aria-expanded={profileMenuOpen}><span className="user-avatar header-avatar">U</span><span className="header-profile-name">Seu perfil</span><ChevronDown size={15} /></button>
        {profileMenuOpen && <div className="header-profile-menu"><span><ShieldCheck size={15} /> Perfil local · sem sincronização entre dispositivos</span><Link to="/settings" onClick={() => setProfileMenuOpen(false)}>Configurações</Link></div>}
      </div>
    </div>
  </header>
}

