import { addDays, differenceInCalendarDays, endOfMonth, endOfYear, format, startOfMonth, startOfYear, subDays, subMonths, subYears } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import type { Category } from '../types/category'
import type { Transaction } from '../types/transaction'
import type { DateRange, PeriodBucket } from './date'
import { toDateOnly } from './date'

export type ReportPreset = 'thisMonth' | 'previousMonth' | 'last3Months' | 'last6Months' | 'thisYear' | 'previousYear' | 'custom'
export type ReportSelection = { preset: ReportPreset; start: string; end: string }
export type ReportTotals = { income: number; expenses: number; balance: number; savingsRate: number | null }
export type ReportTrendPoint = PeriodBucket & { income: number; expenses: number; balance: number }
export type ReportCategoryExpense = { categoryId: string; label: string; color: string; amount: number; share: number }
export type MetricComparison = { current: number; previous: number; difference: number; percent: number | null; favorable: boolean }
export type ReportComparison = { income: MetricComparison; expenses: MetricComparison; balance: MetricComparison; savingsRate: { current: number | null; previous: number | null; differencePoints: number | null; favorable: boolean | null } }
function parseDate(date: string): Date { return new Date(`${date}T12:00:00`) }
export function defaultReportSelection(now = new Date()): ReportSelection { return { preset: 'thisMonth', start: toDateOnly(startOfMonth(now)), end: toDateOnly(now) } }
export function getReportDateRange(selection: ReportSelection, now = new Date()): DateRange | null {
  if (selection.preset === 'custom') return selection.start && selection.end && selection.start <= selection.end ? { start: selection.start, end: selection.end } : null
  const anchor = selection.preset === 'previousMonth' ? subMonths(now, 1) : selection.preset === 'previousYear' ? subYears(now, 1) : now
  const start = selection.preset === 'thisMonth' || selection.preset === 'previousMonth' ? startOfMonth(anchor)
    : selection.preset === 'last3Months' ? startOfMonth(subMonths(now, 2))
      : selection.preset === 'last6Months' ? startOfMonth(subMonths(now, 5))
        : selection.preset === 'thisYear' ? startOfYear(now)
          : selection.preset === 'previousYear' ? startOfYear(anchor) : startOfMonth(now)
  const end = selection.preset === 'previousMonth' ? endOfMonth(anchor) : selection.preset === 'previousYear' ? endOfYear(anchor) : now
  return { start: toDateOnly(start), end: toDateOnly(end) }
}
export function getPreviousReportDateRange(selection: ReportSelection, range: DateRange): DateRange {
  if (selection.preset === 'thisMonth' || selection.preset === 'previousMonth') { const month = subMonths(parseDate(range.start), 1); return { start: toDateOnly(startOfMonth(month)), end: toDateOnly(endOfMonth(month)) } }
  if (selection.preset === 'last3Months' || selection.preset === 'last6Months') { const months = selection.preset === 'last3Months' ? 3 : 6; const end = subDays(parseDate(range.start), 1); return { start: toDateOnly(startOfMonth(subMonths(parseDate(range.start), months))), end: toDateOnly(end) } }
  if (selection.preset === 'thisYear' || selection.preset === 'previousYear') { const year = subYears(parseDate(range.start), 1); return { start: toDateOnly(startOfYear(year)), end: toDateOnly(endOfYear(year)) } }
  const days = differenceInCalendarDays(parseDate(range.end), parseDate(range.start)) + 1; const end = subDays(parseDate(range.start), 1)
  return { start: toDateOnly(subDays(end, days - 1)), end: toDateOnly(end) }
}
export function filterReportTransactions(transactions: Transaction[], range: DateRange): Transaction[] { return transactions.filter((item) => item.date >= range.start && item.date <= range.end) }
export function calculateReportTotals(transactions: Transaction[]): ReportTotals {
  const income = transactions.reduce((sum, item) => sum + (item.type === 'income' ? item.amount : 0), 0)
  const expenses = transactions.reduce((sum, item) => sum + (item.type === 'expense' ? item.amount : 0), 0)
  return { income, expenses, balance: income - expenses, savingsRate: income === 0 ? null : (income - expenses) / income * 100 }
}
function bucketDates(range: DateRange): PeriodBucket[] {
  const start = parseDate(range.start); const end = parseDate(range.end); const totalDays = differenceInCalendarDays(end, start) + 1; const buckets: PeriodBucket[] = []
  if (totalDays <= 45) { for (let date = start; date <= end; date = addDays(date, 1)) { const key = toDateOnly(date); buckets.push({ key, label: format(date, 'd MMM', { locale: ptBR }), start: key, end: key }) } return buckets }
  for (let month = startOfMonth(start); month <= end; month = subMonths(month, -1)) { const monthStart = month < start ? start : month; const monthEnd = endOfMonth(month) > end ? end : endOfMonth(month); buckets.push({ key: format(month, 'yyyy-MM'), label: format(month, 'MMM yy', { locale: ptBR }), start: toDateOnly(monthStart), end: toDateOnly(monthEnd) }) }
  return buckets
}
export function aggregateReportByPeriod(transactions: Transaction[], range: DateRange): ReportTrendPoint[] {
  return bucketDates(range).map((bucket) => { const within = transactions.filter((item) => item.date >= bucket.start && item.date <= bucket.end); const totals = calculateReportTotals(within); return { ...bucket, income: totals.income, expenses: totals.expenses, balance: totals.balance } })
}
export function calculateReportBalanceEvolution(transactions: Transaction[], range: DateRange): ReportTrendPoint[] {
  let balance = 0
  return aggregateReportByPeriod(transactions, range).map((point) => { balance += point.balance; return { ...point, balance } })
}
export function aggregateReportExpensesByCategory(transactions: Transaction[], categories: Category[]): ReportCategoryExpense[] {
  const amounts = new Map<string, number>()
  for (const item of transactions) if (item.type === 'expense') amounts.set(item.categoryId, (amounts.get(item.categoryId) ?? 0) + item.amount)
  const total = [...amounts.values()].reduce((sum, amount) => sum + amount, 0)
  return [...amounts.entries()].map(([categoryId, amount]) => { const category = categories.find((item) => item.id === categoryId && item.type === 'expense'); return { categoryId, label: category?.name ?? 'Categoria excluída', color: category?.color ?? '#8b9a91', amount, share: total === 0 ? 0 : amount / total } }).sort((a, b) => b.amount - a.amount)
}
function compareMetric(current: number, previous: number, favorableWhenIncreasing: boolean): MetricComparison { const difference = current - previous; return { current, previous, difference, percent: previous === 0 ? null : difference / Math.abs(previous) * 100, favorable: favorableWhenIncreasing ? difference >= 0 : difference <= 0 } }
export function compareReportPeriods(current: ReportTotals, previous: ReportTotals): ReportComparison {
  const differencePoints = current.savingsRate === null || previous.savingsRate === null ? null : current.savingsRate - previous.savingsRate
  return { income: compareMetric(current.income, previous.income, true), expenses: compareMetric(current.expenses, previous.expenses, false), balance: compareMetric(current.balance, previous.balance, true), savingsRate: { current: current.savingsRate, previous: previous.savingsRate, differencePoints, favorable: differencePoints === null ? null : differencePoints >= 0 } }
}
export function transactionsForReportDetail(transactions: Transaction[], range: DateRange, type: Transaction['type'] | 'all', categoryId?: string): Transaction[] { return filterReportTransactions(transactions, range).filter((item) => (type === 'all' || item.type === type) && (!categoryId || item.categoryId === categoryId)).sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)) }
