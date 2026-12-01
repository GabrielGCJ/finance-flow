import type { Budget } from '../types/budget'
import type { Category } from '../types/category'
import type { Transaction } from '../types/transaction'
import type { DashboardPeriod } from './date'
import { getDashboardDateRange } from './date'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export type BudgetStatus = 'normal' | 'attention' | 'exceeded'
export type BudgetProgress = { budget: Budget; spent: number; remaining: number; percentage: number; progress: number; status: BudgetStatus; category: Category | undefined }
export function getBudgetRange(month: number, year: number) {
  const start = `${year}-${String(month).padStart(2, '0')}-01`
  const lastDay = new Date(year, month, 0).getDate()
  return { start, end: `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}` }
}
export function calculateBudgetProgress(budget: Budget, transactions: Transaction[], categories: Category[]): BudgetProgress {
  const range = getBudgetRange(budget.month, budget.year)
  const spent = transactions.reduce((sum, transaction) => sum + (transaction.type === 'expense' && transaction.categoryId === budget.categoryId && transaction.date >= range.start && transaction.date <= range.end ? transaction.amount : 0), 0)
  const percentage = spent / budget.limitAmount * 100
  const status: BudgetStatus = percentage >= 100 ? 'exceeded' : percentage >= 80 ? 'attention' : 'normal'
  return { budget, spent, remaining: budget.limitAmount - spent, percentage, progress: Math.min(100, percentage), status, category: categories.find((category) => category.id === budget.categoryId) }
}
export function filterBudgetsByPeriod(budgets: Budget[], period: DashboardPeriod, now = new Date()): Budget[] {
  const range = getDashboardDateRange(period, now)
  return budgets.filter((budget) => {
    const monthStart = `${budget.year}-${String(budget.month).padStart(2, '0')}-01`
    const monthEnd = getBudgetRange(budget.month, budget.year).end
    return monthStart <= range.end && monthEnd >= range.start
  })
}
export function budgetMonthLabel(month: number, year: number) {
  return format(new Date(year, month - 1, 1), 'MMMM yyyy', { locale: ptBR })
}
