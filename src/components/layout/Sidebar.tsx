import { useState } from 'react'
import { NavLink } from 'react-router'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import type { NavigationItem } from '../../routes/routeConfig'
import { planningNavigation, primaryNavigation, settingsNavigation } from '../../routes/routeConfig'
import { Brand } from './Brand'

function SidebarLink({ item, collapsed, onNavigate }: { item: NavigationItem; collapsed: boolean; onNavigate?: () => void }) {
  const Icon = item.icon
  return <NavLink to={item.path} end={item.path === '/'} title={collapsed ? item.label : undefined} aria-label={item.label} onClick={onNavigate} className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}>
    <Icon size={18} strokeWidth={1.8} aria-hidden="true" />{!collapsed && <span>{item.label}</span>}
  </NavLink>
}

export function Sidebar({ mobileOpen, onMobileClose }: { mobileOpen: boolean; onMobileClose: () => void }) {
  const [collapsed, setCollapsed] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const classes = `sidebar${collapsed ? ' collapsed' : ''}${mobileOpen ? ' mobile-open' : ''}`
  return <>
    {mobileOpen && <button className="sidebar-scrim" type="button" onClick={onMobileClose} aria-label="Fechar menu de navegação" />}
    <aside className={classes} aria-label="Navegação principal">
      <div className="sidebar-brand-row">
        <NavLink to="/" className="brand-home" aria-label="FinanceFlow — Visão geral" onClick={onMobileClose}><Brand compact={collapsed} /></NavLink>
        <button className="icon-button mobile-close" type="button" onClick={onMobileClose} aria-label="Fechar menu"><X size={18} /></button>
        <button className="icon-button collapse-toggle" type="button" onClick={() => setCollapsed(!collapsed)} aria-label={collapsed ? 'Expandir menu lateral' : 'Recolher menu lateral'} title={collapsed ? 'Expandir menu' : 'Recolher menu'}>{collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}</button>
      </div>
      <nav className="sidebar-navigation">
        <p className="nav-group-label">Workspace</p>
        {primaryNavigation.map((item) => <SidebarLink key={item.path} item={item} collapsed={collapsed} onNavigate={onMobileClose} />)}
        <p className="nav-group-label planning-label">Planejamento</p>
        {planningNavigation.map((item) => <SidebarLink key={item.path} item={item} collapsed={collapsed} onNavigate={onMobileClose} />)}
      </nav>
      <div className="sidebar-bottom">
        <SidebarLink item={settingsNavigation} collapsed={collapsed} onNavigate={onMobileClose} />
        <div className="profile-wrap">
          <button className={`profile-trigger${profileOpen ? ' selected' : ''}`} type="button" onClick={() => setProfileOpen(!profileOpen)} aria-expanded={profileOpen} aria-label="Abrir menu do perfil" title={collapsed ? 'Perfil do usuário' : undefined}>
            <span className="user-avatar">U</span>{!collapsed && <span className="profile-copy"><strong>Seu perfil</strong><small>Conta local</small></span>}{!collapsed && <span className="profile-menu-dots" aria-hidden="true">···</span>}
          </button>
          {profileOpen && <div className={`profile-popover${collapsed ? ' popover-collapsed' : ''}`}><span className="popover-title">Perfil do usuário</span><span className="popover-note">Disponível em uma fase futura</span><NavLink to="/settings" onClick={() => { setProfileOpen(false); onMobileClose() }}>Abrir configurações</NavLink></div>}
        </div>
      </div>
    </aside>
  </>
}
