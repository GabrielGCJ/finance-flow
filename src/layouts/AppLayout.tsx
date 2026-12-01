import { useState } from 'react'
import { Outlet, useLocation } from 'react-router'
import { Header } from '../components/layout/Header'
import { Sidebar } from '../components/layout/Sidebar'

export function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  return <div className="app-shell flex min-h-screen">
    <Sidebar mobileOpen={mobileOpen} onMobileClose={() => setMobileOpen(false)} />
    <div className="app-main flex min-w-0 flex-1 flex-col">
      <Header pathname={location.pathname} onMenuOpen={() => setMobileOpen(true)} />
      <main className="content-scroll flex-1" id="main-content" tabIndex={-1}><Outlet /></main>
    </div>
  </div>
}
