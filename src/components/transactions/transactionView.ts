import type { Transaction, TransactionType } from '../../types/transaction'
import { DEFAULT_CATEGORIES } from '../../data/categories'
import type { DashboardPeriod } from '../../utils/date'
import { filterTransactionsByPeriod } from '../../utils/financialCalculations'
export type TransactionSort = 'newest' | 'oldest' | 'highest' | 'lowest'
export type TransactionFilters = { query: string; type: TransactionType | 'all'; categoryId: string; period: DashboardPeriod | 'all'; sort: TransactionSort }
export function parseBrazilianAmount(value: string): number { const normalized = value.trim().replace(/\s/g, '').replace(/R\$/i, '').replace(/\./g, '').replace(',', '.'); const amount = Number(normalized); return Number.isFinite(amount) ? Math.round(amount * 100) : 0 }
export function getVisibleTransactions(transactions: Transaction[], filters: TransactionFilters, now = new Date()): Transaction[] {
  let result = filters.period === 'all' ? [...transactions] : filterTransactionsByPeriod(transactions, filters.period, now)
  if (filters.type !== 'all') result = result.filter((transaction) => transaction.type === filters.type)
  if (filters.categoryId) result = result.filter((transaction) => transaction.categoryId === filters.categoryId)
  const query = filters.query.trim().toLocaleLowerCase('pt-BR')
  if (query) result = result.filter((transaction) => transaction.description.toLocaleLowerCase('pt-BR').includes(query))
  return result.sort((a, b) => filters.sort === 'oldest' ? a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt) : filters.sort === 'highest' ? b.amount - a.amount || b.date.localeCompare(a.date) : filters.sort === 'lowest' ? a.amount - b.amount || b.date.localeCompare(a.date) : b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
}
export function categoriesForType(type: TransactionType | 'all') { return DEFAULT_CATEGORIES.filter((category) => type === 'all' || category.type === type) }
