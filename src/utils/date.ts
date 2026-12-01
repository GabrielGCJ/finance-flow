import { addDays, endOfMonth, format, startOfMonth, startOfYear, subMonths } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export type DashboardPeriod = 'thisMonth' | 'previousMonth' | 'last3Months' | 'last6Months' | 'thisYear'
export type DateRange = { start: string; end: string }

export const dashboardPeriodOptions: { value: DashboardPeriod; label: string }[] = [
  { value: 'thisMonth', label: 'Este mês' },
  { value: 'previousMonth', label: 'Mês anterior' },
  { value: 'last3Months', label: 'Últimos 3 meses' },
  { value: 'last6Months', label: 'Últimos 6 meses' },
  { value: 'thisYear', label: 'Este ano' },
]

export function toDateOnly(date: Date): string {
  return format(date, 'yyyy-MM-dd')
}

export function formatTransactionDate(date: string): string {
  return format(new Date(`${date}T12:00:00`), 'dd MMM yyyy', { locale: ptBR })
}

export function getDashboardDateRange(period: DashboardPeriod, now = new Date()): DateRange {
  const month = startOfMonth(now)
  const start = period === 'thisMonth' ? month
    : period === 'previousMonth' ? startOfMonth(subMonths(now, 1))
      : period === 'last3Months' ? startOfMonth(subMonths(now, 2))
        : period === 'last6Months' ? startOfMonth(subMonths(now, 5))
          : startOfYear(now)
  const end = period === 'previousMonth' ? endOfMonth(subMonths(now, 1)) : now
  return { start: toDateOnly(start), end: toDateOnly(end) }
}

export type PeriodBucket = { key: string; label: string; start: string; end: string }
export function getPeriodBuckets(period: DashboardPeriod, now = new Date()): PeriodBucket[] {
  const range = getDashboardDateRange(period, now)
  const start = new Date(`${range.start}T12:00:00`)
  const end = new Date(`${range.end}T12:00:00`)
  const isMonth = period === 'thisMonth' || period === 'previousMonth'
  const buckets: PeriodBucket[] = []

  if (isMonth) {
    for (let index = 0; ; index += 1) {
      const bucketStart = addDays(start, index * 7)
      if (bucketStart > end) break
      const bucketEnd = addDays(bucketStart, 6) < end ? addDays(bucketStart, 6) : end
      buckets.push({ key: `week-${index + 1}`, label: `Sem. ${index + 1}`, start: toDateOnly(bucketStart), end: toDateOnly(bucketEnd) })
    }
    return buckets
  }

  const monthCount = period === 'last3Months' ? 3 : period === 'last6Months' ? 6 : now.getMonth() + 1
  for (let index = monthCount - 1; index >= 0; index -= 1) {
    const monthStart = startOfMonth(subMonths(now, index))
    const monthEndCandidate = endOfMonth(monthStart)
    const monthEnd = monthEndCandidate > end ? end : monthEndCandidate
    buckets.push({ key: format(monthStart, 'yyyy-MM'), label: format(monthStart, 'MMM', { locale: ptBR }), start: toDateOnly(monthStart), end: toDateOnly(monthEnd) })
  }
  return buckets
}
