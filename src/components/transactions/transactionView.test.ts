import { describe, expect, it } from 'vitest'
import { transactionDraftSchema } from '../../types/transaction'
import type { Transaction } from '../../types/transaction'
import { categoriesForType, getVisibleTransactions, parseBrazilianAmount } from './transactionView'

const records: Transaction[] = [
  { id: 'income-1', description: 'Salário mensal', amount: 450000, type: 'income', categoryId: 'salary', date: '2026-06-12', createdAt: '2026-06-12T12:00:00.000Z', updatedAt: '2026-06-12T12:00:00.000Z' },
  { id: 'food-1', description: 'Mercado Central', amount: 15890, type: 'expense', categoryId: 'food', date: '2026-06-15', createdAt: '2026-06-15T12:00:00.000Z', updatedAt: '2026-06-15T12:00:00.000Z' },
  { id: 'food-2', description: 'Feira do mês', amount: 8900, type: 'expense', categoryId: 'food', date: '2026-05-20', createdAt: '2026-05-20T12:00:00.000Z', updatedAt: '2026-05-20T12:00:00.000Z' },
]
const defaults = { query: '', type: 'all' as const, categoryId: '', period: 'all' as const, sort: 'newest' as const }

describe('transaction form parsing and validation', () => {
  it('converts Brazilian real input to integer cents', () => {
    expect(parseBrazilianAmount('R$ 1.234,56')).toBe(123456)
    expect(parseBrazilianAmount('0,01')).toBe(1)
  })
  it('accepts income and expense drafts with positive cents', () => {
    for (const type of ['income', 'expense'] as const) {
      expect(transactionDraftSchema.safeParse({ description: 'Teste', amount: 100, type, categoryId: type === 'income' ? 'salary' : 'food', date: '2026-06-01' }).success).toBe(true)
    }
  })
  it('rejects missing required fields and zero or negative amounts', () => {
    expect(transactionDraftSchema.safeParse({ description: '', amount: 0, type: 'expense', categoryId: '', date: '' }).success).toBe(false)
    expect(transactionDraftSchema.safeParse({ description: 'Inválida', amount: -10, type: 'income', categoryId: 'salary', date: '2026-06-01' }).success).toBe(false)
  })
  it('limits available categories to the selected movement type', () => {
    expect(categoriesForType('income').every((category) => category.type === 'income')).toBe(true)
    expect(categoriesForType('expense').every((category) => category.type === 'expense')).toBe(true)
    expect(categoriesForType('all')).toHaveLength(categoriesForType('income').length + categoriesForType('expense').length)
  })
})

describe('transaction list filters and sorting', () => {
  it('filters by type, category and case-insensitive description', () => {
    expect(getVisibleTransactions(records, { ...defaults, type: 'expense' })).toHaveLength(2)
    expect(getVisibleTransactions(records, { ...defaults, categoryId: 'food' })).toHaveLength(2)
    expect(getVisibleTransactions(records, { ...defaults, query: 'MERCADO' }).map((item) => item.id)).toEqual(['food-1'])
  })
  it('sorts by newest, oldest and amount', () => {
    expect(getVisibleTransactions(records, { ...defaults, sort: 'newest' }).map((item) => item.id)).toEqual(['food-1', 'income-1', 'food-2'])
    expect(getVisibleTransactions(records, { ...defaults, sort: 'oldest' }).map((item) => item.id)).toEqual(['food-2', 'income-1', 'food-1'])
    expect(getVisibleTransactions(records, { ...defaults, sort: 'highest' })[0].id).toBe('income-1')
    expect(getVisibleTransactions(records, { ...defaults, sort: 'lowest' })[0].id).toBe('food-2')
  })
  it('filters by selected period', () => {
    expect(getVisibleTransactions(records, { ...defaults, period: 'thisMonth' }, new Date('2026-06-20T12:00:00')).map((item) => item.id)).toEqual(['food-1', 'income-1'])
  })
})
