import { describe, expect, it } from 'vitest'
import type { Transaction } from '../types/transaction'
import { calculateCurrentBalance, calculatePeriodTotals } from '../utils/financialCalculations'
import { initialTransactionsState, transactionsReducer } from './transactionsReducer'

const salary: Transaction = { id: 'salary', description: 'Salário', amount: 125050, type: 'income', categoryId: 'salary', date: '2026-11-02', createdAt: '2026-11-02T09:00:00.000Z', updatedAt: '2026-11-02T09:00:00.000Z' }
const expense: Transaction = { id: 'food', description: 'Mercado', amount: 2550, type: 'expense', categoryId: 'food', date: '2026-11-03', createdAt: '2026-11-03T09:00:00.000Z', updatedAt: '2026-11-03T09:00:00.000Z' }
const now = new Date('2026-11-15T12:00:00.000Z')

describe('transactionsReducer', () => {
  it('hidrata o estado com os dados recuperados pelo repository', () => {
    const state = transactionsReducer(initialTransactionsState, { type: 'load-success', transactions: [salary] })
    expect(state).toMatchObject({ status: 'ready', transactions: [salary], error: null })
  })

  it('reflete criação, edição e exclusão na mesma fonte usada pelos indicadores', () => {
    let state = transactionsReducer(initialTransactionsState, { type: 'load-success', transactions: [salary] })
    state = transactionsReducer(state, { type: 'create', transaction: expense })
    expect(calculatePeriodTotals(state.transactions, 'thisMonth', now)).toEqual({ income: 125050, expenses: 2550, savings: 122500 })
    expect(calculateCurrentBalance(state.transactions, now)).toBe(122500)
    const edited = { ...expense, amount: 3050, updatedAt: '2026-11-04T09:00:00.000Z' }
    state = transactionsReducer(state, { type: 'update', transaction: edited })
    expect(calculatePeriodTotals(state.transactions, 'thisMonth', now).savings).toBe(122000)
    state = transactionsReducer(state, { type: 'delete', id: edited.id })
    expect(calculatePeriodTotals(state.transactions, 'thisMonth', now).expenses).toBe(0)
    expect(state.transactions).toEqual([salary])
  })

  it('preserva as transações existentes e sinaliza erros de leitura', () => {
    const loaded = transactionsReducer(initialTransactionsState, { type: 'load-success', transactions: [salary] })
    const failed = transactionsReducer(loaded, { type: 'load-failure', message: 'falha de leitura' })
    expect(failed.transactions).toEqual([salary])
    expect(failed.status).toBe('error')
    expect(failed.error).toBe('falha de leitura')
  })

  it('limpa alertas sem alterar os registros financeiros', () => {
    const failed = transactionsReducer(initialTransactionsState, { type: 'load-failure', message: 'erro' })
    const cleared = transactionsReducer(failed, { type: 'clear-error' })
    expect(cleared.error).toBeNull()
    expect(cleared.status).toBe('error')
  })
})
