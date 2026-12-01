import { createContext } from 'react'
import type { Transaction, TransactionChanges, TransactionDraft } from '../types/transaction'

export type TransactionsContextValue = {
  transactions: Transaction[]
  status: 'loading' | 'ready' | 'error'
  error: string | null
  reloadTransactions: () => Transaction[]
  addTransaction: (input: TransactionDraft) => Transaction
  editTransaction: (id: string, changes: TransactionChanges) => Transaction
  deleteTransaction: (id: string) => void
  clearTransactions: () => void
  dismissError: () => void
}

export const TransactionsContext = createContext<TransactionsContextValue | null>(null)
