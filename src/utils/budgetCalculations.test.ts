import { describe, expect, it } from 'vitest'
import { DEFAULT_CATEGORIES } from '../data/categories'
import type { Budget } from '../types/budget'
import type { Transaction } from '../types/transaction'
import { calculateBudgetProgress, filterBudgetsByPeriod, getBudgetRange } from './budgetCalculations'
const budget: Budget = { id: 'b1', categoryId: 'food', limitAmount: 10000, month: 6, year: 2026, createdAt: '2026-06-01T00:00:00.000Z', updatedAt: '2026-06-01T00:00:00.000Z' }
function expense(id: string, amount: number, date: string, type: Transaction['type'] = 'expense', categoryId = 'food'): Transaction { return { id, description: id, amount, type, categoryId, date, createdAt: `${date}T12:00:00.000Z`, updatedAt: `${date}T12:00:00.000Z` } }
const categories = DEFAULT_CATEGORIES

describe('budget calculations', () => {
  it('uses full month boundaries and counts only matching category expenses', () => {
    const tx = [expense('first', 5000, '2026-06-01'), expense('last', 3000, '2026-06-30'), expense('other-month', 4000, '2026-07-01'), expense('income', 8000, '2026-06-15', 'income'), expense('other-category', 1000, '2026-06-12', 'expense', 'housing')]
    expect(getBudgetRange(6, 2026)).toEqual({ start: '2026-06-01', end: '2026-06-30' })
    expect(calculateBudgetProgress(budget, tx, categories)).toMatchObject({ spent: 8000, remaining: 2000, percentage: 80, progress: 80, status: 'attention' })
  })
  it('changes status at 80 and 100 percent and caps only the visual progress', () => {
    const at79 = calculateBudgetProgress(budget, [expense('a', 7900, '2026-06-15')], categories)
    const at80 = calculateBudgetProgress(budget, [expense('a', 8000, '2026-06-15')], categories)
    const at100 = calculateBudgetProgress(budget, [expense('a', 10000, '2026-06-15')], categories)
    const above = calculateBudgetProgress(budget, [expense('a', 12500, '2026-06-15')], categories)
    expect(at79.status).toBe('normal')
    expect(at80.status).toBe('attention')
    expect(at100.status).toBe('exceeded')
    expect(above).toMatchObject({ percentage: 125, progress: 100, remaining: -2500 })
  })
  it('filters monthly budgets to months overlapping the selected Dashboard period', () => {
    const previous: Budget = { ...budget, id: 'b0', month: 5 }
    const next: Budget = { ...budget, id: 'b2', month: 7 }
    expect(filterBudgetsByPeriod([previous, budget, next], 'thisMonth', new Date('2026-06-10T12:00:00Z')).map((item) => item.id)).toEqual(['b1'])
    expect(filterBudgetsByPeriod([previous, budget, next], 'last3Months', new Date('2026-06-10T12:00:00Z'))).toHaveLength(2)
  })
  it('recalculates progress from a changed transaction collection', () => {
    const before = calculateBudgetProgress(budget, [expense('a', 5000, '2026-06-15')], categories)
    const afterCreate = calculateBudgetProgress(budget, [expense('a', 5000, '2026-06-15'), expense('b', 2000, '2026-06-18')], categories)
    const afterEdit = calculateBudgetProgress(budget, [expense('a', 7000, '2026-06-15')], categories)
    const afterDelete = calculateBudgetProgress(budget, [], categories)
    expect(before.spent).toBe(5000)
    expect(afterCreate.spent).toBe(7000)
    expect(afterEdit.spent).toBe(7000)
    expect(afterDelete.spent).toBe(0)
  })
})

