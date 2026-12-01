import { AlertTriangle, CircleCheck, CircleDollarSign, OctagonAlert } from 'lucide-react'
import type { Budget } from '../../types/budget'
import type { Category } from '../../types/category'
import type { Transaction } from '../../types/transaction'
import { calculateBudgetProgress, filterBudgetsByPeriod } from '../../utils/budgetCalculations'
import type { DashboardPeriod } from '../../utils/date'
import { formatCurrency } from '../../utils/currency'
import { SectionCard } from '../ui/PageElements'
export function BudgetDashboardSummary({ budgets, categories, transactions, period, status, error }: { budgets: Budget[]; categories: Category[]; transactions: Transaction[]; period: DashboardPeriod; status: 'loading' | 'ready' | 'error'; error: string | null }) {
  const active = filterBudgetsByPeriod(budgets, period)
  const progress = active.map((budget) => calculateBudgetProgress(budget, transactions, categories))
  const normal = progress.filter((item) => item.status === 'normal').length
  const attention = progress.filter((item) => item.status === 'attention').length
  const exceeded = progress.filter((item) => item.status === 'exceeded').length
  const alerts = progress.filter((item) => item.status !== 'normal').sort((a, b) => b.percentage - a.percentage)
  return <SectionCard title="Orçamentos do período" description="Limites mensais calculados a partir das despesas registradas." className="dashboard-budget-card">
    <div className="budget-dashboard-stats"><div><CircleDollarSign size={16} /><span>Ativos</span><strong>{active.length}</strong></div><div className="normal"><CircleCheck size={16} /><span>Normal</span><strong>{normal}</strong></div><div className="attention"><AlertTriangle size={16} /><span>Atenção</span><strong>{attention}</strong></div><div className="exceeded"><OctagonAlert size={16} /><span>Excedidos</span><strong>{exceeded}</strong></div></div>
    {status === 'error' ? <p className='budget-dashboard-empty' role='alert'>{error ?? 'Os orçamentos não puderam ser carregados.'}</p> : status === 'loading' ? <p className='budget-dashboard-empty' role='status'>Carregando orçamentos…</p> : alerts.length > 0 ? <ul className="budget-alert-list">{alerts.slice(0, 4).map((item) => <li key={item.budget.id}><span className="budget-alert-dot" data-status={item.status} style={{ backgroundColor: item.category?.color ?? '#9ba99f' }} /><span>{item.category?.name ?? 'Categoria removida'}</span><strong>{Math.round(item.percentage)}%</strong><small>{formatCurrency(item.spent)} / {formatCurrency(item.budget.limitAmount)}</small></li>)}</ul> : <p className="budget-dashboard-empty">{active.length ? 'Nenhuma categoria precisa de atenção.' : 'Não há orçamentos cadastrados neste período.'}</p>}
  </SectionCard>
}


