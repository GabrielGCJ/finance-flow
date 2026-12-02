import { ArrowLeftRight, ArrowDownLeft, ArrowUpRight, Tags, PieChart, Target, Settings2, LayoutDashboard, ChartNoAxesCombined } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export type NavigationItem = { label: string; path: string; icon: LucideIcon }
export const primaryNavigation: NavigationItem[] = [
  { label: 'Visão geral', path: '/', icon: LayoutDashboard },
  { label: 'Transações', path: '/transactions', icon: ArrowLeftRight },
  { label: 'Receitas', path: '/income', icon: ArrowDownLeft },
  { label: 'Despesas', path: '/expenses', icon: ArrowUpRight },
  { label: 'Categorias', path: '/categories', icon: Tags },
  { label: 'Relatórios', path: '/reports', icon: ChartNoAxesCombined },
]
export const planningNavigation: NavigationItem[] = [
  { label: 'Orçamentos', path: '/budgets', icon: PieChart },
  { label: 'Metas financeiras', path: '/goals', icon: Target },
]
export const settingsNavigation: NavigationItem = { label: 'Configurações', path: '/settings', icon: Settings2 }
export const pageTitles: Record<string, string> = {
  '/': 'Visão geral', '/transactions': 'Transações', '/income': 'Receitas', '/expenses': 'Despesas',
  '/categories': 'Categorias', '/reports': 'Relatórios', '/budgets': 'Orçamentos', '/goals': 'Metas financeiras', '/settings': 'Configurações',
}
