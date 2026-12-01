import { describe, expect, it } from 'vitest'
import type { Transaction } from '../types/transaction'
import { DEFAULT_CATEGORIES } from '../data/categories'
import { aggregateIncomeExpenseByPeriod, calculateBalanceEvolution, calculateCurrentBalance, calculateExpensesByCategory, calculatePeriodTotals, filterTransactionsByPeriod, getRecentTransactions, sumTransactions } from './financialCalculations'
import { dashboardPeriodOptions } from './date'

const now = new Date('2026-11-15T12:00:00.000Z')
const entries: Transaction[] = [
  { id: 'salary', description: 'Salário', amount: 500000, type: 'income', categoryId: 'salary', date: '2026-11-01', createdAt: '2026-11-01T10:00:00.000Z', updatedAt: '2026-11-01T10:00:00.000Z' },
  { id: 'freelance', description: 'Freelance', amount: 12550, type: 'income', categoryId: 'freelance', date: '2026-11-10', createdAt: '2026-11-10T10:00:00.000Z', updatedAt: '2026-11-10T10:00:00.000Z' },
  { id: 'food', description: 'Mercado', amount: 6789, type: 'expense', categoryId: 'food', date: '2026-11-11', createdAt: '2026-11-11T10:00:00.000Z', updatedAt: '2026-11-11T10:00:00.000Z' },
  { id: 'housing', description: 'Aluguel', amount: 100000, type: 'expense', categoryId: 'housing', date: '2026-10-15', createdAt: '2026-10-15T10:00:00.000Z', updatedAt: '2026-10-15T10:00:00.000Z' },
  { id: 'old', description: 'Reserva', amount: 200000, type: 'income', categoryId: 'investments', date: '2025-12-01', createdAt: '2025-12-01T10:00:00.000Z', updatedAt: '2025-12-01T10:00:00.000Z' },
  { id: 'future', description: 'Próxima renda', amount: 999999, type: 'income', categoryId: 'income-other', date: '2026-12-01', createdAt: '2026-11-12T10:00:00.000Z', updatedAt: '2026-11-12T10:00:00.000Z' },
]

describe('financial calculations', () => {
  it('usa centavos inteiros e calcula entradas, saídas e economia do período', () => {
    expect(calculatePeriodTotals(entries, 'thisMonth', now)).toEqual({ income: 512550, expenses: 6789, savings: 505761 })
    expect(sumTransactions(entries, 'income')).toBe(1712549)
  })

  it('mantém o saldo histórico distinto do resultado do mês', () => {
    expect(calculateCurrentBalance(entries, now)).toBe(605761)
    expect(calculatePeriodTotals(entries, 'thisMonth', now).savings).toBe(505761)
  })

  it('filtra este mês, mês anterior, últimos 3/6 meses e ano corrente', () => {
    expect(filterTransactionsByPeriod(entries, 'thisMonth', now).map((item) => item.id)).toEqual(['salary', 'freelance', 'food'])
    expect(filterTransactionsByPeriod(entries, 'previousMonth', now).map((item) => item.id)).toEqual(['housing'])
    expect(filterTransactionsByPeriod(entries, 'last3Months', now).map((item) => item.id)).toEqual(['salary', 'freelance', 'food', 'housing'])
    expect(filterTransactionsByPeriod(entries, 'last6Months', now)).toHaveLength(4)
    expect(filterTransactionsByPeriod(entries, 'thisYear', now)).toHaveLength(4)
    expect(dashboardPeriodOptions).toHaveLength(5)
  })

  it('agrupa receitas e despesas em buckets semanais no mês atual', () => {
    const trend = aggregateIncomeExpenseByPeriod(entries, 'thisMonth', now)
    expect(trend[0]).toMatchObject({ label: 'Sem. 1', income: 500000, expenses: 0 })
    expect(trend[1]).toMatchObject({ label: 'Sem. 2', income: 12550, expenses: 6789 })
  })

  it('calcula saldo acumulado incluindo o saldo anterior ao período', () => {
    const evolution = calculateBalanceEvolution(entries, 'thisMonth', now)
    expect(evolution[0]).toMatchObject({ label: 'Sem. 1', balance: 600000 })
    expect(evolution[1]).toMatchObject({ label: 'Sem. 2', balance: 605761 })
  })

  it('calcula despesas e percentuais por categoria', () => {
    expect(calculateExpensesByCategory(entries, 'last3Months', now)).toEqual([
      expect.objectContaining({ categoryId: 'housing', amount: 100000, share: 100000 / 106789 }),
      expect.objectContaining({ categoryId: 'food', amount: 6789, share: 6789 / 106789 }),
    ])
  })

  it('usa nome e cor da categoria centralizada nos dados do gráfico', () => {
    const editedCategories = DEFAULT_CATEGORIES.map((category) => category.id === 'food' ? { ...category, name: 'Mercado e feira', color: '#123456' } : category)
    expect(calculateExpensesByCategory(entries, 'thisMonth', now, editedCategories)[0]).toMatchObject({ categoryId: 'food', label: 'Mercado e feira', color: '#123456' })
  })

  it('ordena as movimentações mais recentes primeiro e respeita o limite', () => {
    expect(getRecentTransactions(entries, 'thisMonth', 2, now).map((item) => item.id)).toEqual(['food', 'freelance'])
  })

  it('retorna zero e listas vazias quando não existem transações', () => {
    expect(calculateCurrentBalance([], now)).toBe(0)
    expect(calculatePeriodTotals([], 'thisMonth', now)).toEqual({ income: 0, expenses: 0, savings: 0 })
    expect(calculateExpensesByCategory([], 'thisMonth', now)).toEqual([])
    expect(getRecentTransactions([], 'thisMonth', 5, now)).toEqual([])
  })
})
