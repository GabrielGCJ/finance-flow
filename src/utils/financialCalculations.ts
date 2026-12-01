import type { Transaction, TransactionType } from '../types/transaction'
import { DEFAULT_CATEGORIES } from '../data/categories'
import type { Category } from '../types/category'
import type { DashboardPeriod, PeriodBucket } from './date'
import { getDashboardDateRange, getPeriodBuckets } from './date'
import { format } from 'date-fns'

export type PeriodTotals = { income: number; expenses: number; savings: number }
export type IncomeExpensePoint = PeriodBucket & { income: number; expenses: number }
export type BalancePoint = PeriodBucket & { balance: number }
export type CategoryExpense = { categoryId: string; label: string; color: string; amount: number; share: number }

export function filterTransactionsByPeriod(transactions: Transaction[], period: DashboardPeriod, now = new Date()): Transaction[] {
  const range = getDashboardDateRange(period, now)
  return transactions.filter((transaction) => transaction.date >= range.start && transaction.date <= range.end)
}

export function sumTransactions(transactions: Transaction[], type: TransactionType): number {
  return transactions.reduce((sum, transaction) => sum + (transaction.type === type ? transaction.amount : 0), 0)
}

export function calculatePeriodTotals(transactions: Transaction[], period: DashboardPeriod, now = new Date()): PeriodTotals {
  const filtered = filterTransactionsByPeriod(transactions, period, now)
  const income = sumTransactions(filtered, 'income')
  const expenses = sumTransactions(filtered, 'expense')
  return { income, expenses, savings: income - expenses }
}

export function calculateCurrentBalance(transactions: Transaction[], now = new Date()): number {
  const today = format(now, 'yyyy-MM-dd')
  return transactions.reduce((balance, transaction) => {
    if (transaction.date > today) return balance
    return balance + (transaction.type === 'income' ? transaction.amount : -transaction.amount)
  }, 0)
}

export function aggregateIncomeExpenseByPeriod(transactions: Transaction[], period: DashboardPeriod, now = new Date()): IncomeExpensePoint[] {
  const buckets = getPeriodBuckets(period, now)
  return buckets.map((bucket) => {
    const inBucket = transactions.filter((transaction) => transaction.date >= bucket.start && transaction.date <= bucket.end)
    return { ...bucket, income: sumTransactions(inBucket, 'income'), expenses: sumTransactions(inBucket, 'expense') }
  })
}

export function calculateBalanceEvolution(transactions: Transaction[], period: DashboardPeriod, now = new Date()): BalancePoint[] {
  const buckets = getPeriodBuckets(period, now)
  const firstDate = buckets[0]?.start
  const openingBalance = firstDate ? calculateCurrentBalance(transactions.filter((transaction) => transaction.date < firstDate), new Date(`${firstDate}T12:00:00`)) : 0
  let balance = openingBalance
  return buckets.map((bucket) => {
    for (const transaction of transactions) {
      if (transaction.date < bucket.start || transaction.date > bucket.end) continue
      balance += transaction.type === 'income' ? transaction.amount : -transaction.amount
    }
    return { ...bucket, balance }
  })
}

export function calculateExpensesByCategory(transactions: Transaction[], period: DashboardPeriod, now = new Date(), categories: Category[] = DEFAULT_CATEGORIES): CategoryExpense[] {
  const expenses = filterTransactionsByPeriod(transactions, period, now).filter((transaction) => transaction.type === 'expense')
  const totals = new Map<string, number>()
  for (const transaction of expenses) totals.set(transaction.categoryId, (totals.get(transaction.categoryId) ?? 0) + transaction.amount)
  const grandTotal = [...totals.values()].reduce((sum, amount) => sum + amount, 0)
  return [...totals.entries()].map(([categoryId, amount]) => {
    const category = categories.find((item) => item.id === categoryId && item.type === 'expense')
    return { categoryId, label: category?.name ?? 'Outra categoria', color: category?.color ?? '#8b9a91', amount, share: grandTotal > 0 ? amount / grandTotal : 0 }
  }).sort((first, second) => second.amount - first.amount)
}

export function getRecentTransactions(transactions: Transaction[], period: DashboardPeriod, limit = 5, now = new Date()): Transaction[] {
  return filterTransactionsByPeriod(transactions, period, now)
    .slice()
    .sort((first, second) => second.date.localeCompare(first.date) || second.createdAt.localeCompare(first.createdAt))
    .slice(0, limit)
}


