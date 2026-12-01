import { lazy, Suspense, useState } from 'react'
import { Activity, AlertCircle, ArrowDownLeft, ArrowUpRight, CircleDollarSign, RefreshCw, Wallet } from 'lucide-react'
import type { TransactionsStatus } from '../../contexts/transactionsReducer'
import { useTransactions } from '../../hooks/useTransactions'
import { PageHeader } from '../../components/ui/PageElements'
import { DashboardFilters } from '../../components/dashboard/DashboardFilters'
import { RecentTransactions } from '../../components/dashboard/RecentTransactions'
import { SummaryCard } from '../../components/dashboard/SummaryCard'
import { formatCurrency } from '../../utils/currency'
import type { DashboardPeriod } from '../../utils/date'
import { aggregateIncomeExpenseByPeriod, calculateBalanceEvolution, calculateCurrentBalance, calculateExpensesByCategory, calculatePeriodTotals, getRecentTransactions } from '../../utils/financialCalculations'
import { SectionCard } from '../../components/ui/PageElements'
import { useCategories } from '../../hooks/useCategories'
import { useBudgets } from '../../hooks/useBudgets'
import { BudgetDashboardSummary } from '../../components/budgets/BudgetDashboardSummary'

const BalanceChart = lazy(() => import('../../components/dashboard/BalanceChart').then((module) => ({ default: module.BalanceChart })))
const ExpenseCategoriesChart = lazy(() => import('../../components/dashboard/ExpenseCategoriesChart').then((module) => ({ default: module.ExpenseCategoriesChart })))
const IncomeExpenseChart = lazy(() => import('../../components/dashboard/IncomeExpenseChart').then((module) => ({ default: module.IncomeExpenseChart })))

function DashboardDataState({ status }: { status: Exclude<TransactionsStatus, 'ready'> }) {
  const isLoading = status === 'loading'
  const Icon = isLoading ? Activity : AlertCircle
  return <div className="dashboard-data-state" role={isLoading ? 'status' : 'alert'}><Icon size={19} /><strong>{isLoading ? 'Carregando suas transações' : 'Dados indisponíveis'}</strong><span>{isLoading ? 'Consultando o armazenamento local.' : 'Confira o aviso acima e tente carregar novamente.'}</span></div>
}

export function DashboardPage() {
  const { transactions, status, error, reloadTransactions, dismissError } = useTransactions()
  const { categories } = useCategories()
  const { budgets, status: budgetsStatus, error: budgetsError } = useBudgets()
  const [period, setPeriod] = useState<DashboardPeriod>('thisMonth')
  const totals = calculatePeriodTotals(transactions, period)
  const balance = calculateCurrentBalance(transactions)
  const incomeExpense = aggregateIncomeExpenseByPeriod(transactions, period)
  const balanceEvolution = calculateBalanceEvolution(transactions, period)
  const categoryTotals = calculateExpensesByCategory(transactions, period, new Date(), categories)
  const recent = getRecentTransactions(transactions, period)
  const unavailable = status !== 'ready'

  return <div className="page-container">
    <PageHeader eyebrow="SEU RESUMO" title="Visão geral" description="Acompanhe sua vida financeira em um só lugar." />
    <div className="dashboard-toolbar"><span className="dashboard-period-note">Indicadores e gráficos atualizados pelas suas transações.</span><DashboardFilters period={period} onChange={setPeriod} /></div>
    {error && <div className="dashboard-error" role="alert"><span>{error}</span><div><button type="button" onClick={() => { try { reloadTransactions() } catch { /* context exposes the failure */ } }}><RefreshCw size={14} /> Tentar novamente</button><button className="dismiss-error" type="button" onClick={dismissError} aria-label="Dispensar aviso">×</button></div></div>}
    <section className="summary-grid" aria-label="Resumo financeiro">
      <SummaryCard label="Saldo atual" value={unavailable ? '—' : formatCurrency(balance)} caption="Saldo histórico acumulado" icon={Wallet} />
      <SummaryCard label="Receitas do período" value={unavailable ? '—' : formatCurrency(totals.income)} caption="Entradas no intervalo selecionado" icon={ArrowDownLeft} tone="income" />
      <SummaryCard label="Despesas do período" value={unavailable ? '—' : formatCurrency(totals.expenses)} caption="Saídas no intervalo selecionado" icon={ArrowUpRight} tone="expense" />
      <SummaryCard label="Economia do período" value={unavailable ? '—' : formatCurrency(totals.savings)} caption="Receitas menos despesas" icon={CircleDollarSign} tone="savings" />
    </section>
    <div className="dashboard-data-grid">
      <SectionCard title="Receitas versus despesas" description="Comparativo por semana ou mês, conforme o período" className="income-expense-panel">{status === 'ready' ? <Suspense fallback={<DashboardDataState status='loading' />}><IncomeExpenseChart data={incomeExpense} /></Suspense> : <DashboardDataState status={status} />}</SectionCard>
      <SectionCard title="Últimas movimentações" description="Transações dentro do período selecionado" className="recent-panel">{status === 'ready' ? <RecentTransactions transactions={recent} categories={categories} /> : <DashboardDataState status={status} />}</SectionCard>
      <SectionCard title="Evolução do saldo" description="Saldo acumulado até o final de cada intervalo" className="balance-panel">{status === 'ready' ? <Suspense fallback={<DashboardDataState status='loading' />}><BalanceChart data={balanceEvolution} /></Suspense> : <DashboardDataState status={status} />}</SectionCard>
      <SectionCard title="Despesas por categoria" description="Distribuição das despesas no período" className="expense-category-panel">{status === 'ready' ? <Suspense fallback={<DashboardDataState status='loading' />}><ExpenseCategoriesChart data={categoryTotals} /></Suspense> : <DashboardDataState status={status} />}</SectionCard>
      <BudgetDashboardSummary budgets={budgets} categories={categories} transactions={transactions} period={period} status={budgetsStatus} error={budgetsError} />
    </div>
  </div>
}



