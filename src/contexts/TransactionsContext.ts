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
  reassignTransactionsCategory: (categoryId: string, destinationId: string, type: 'income' | 'expense') => Transaction[]
  restoreTransactionCategories: (originals: Transaction[]) => void
  clearTransactions: () => void
  dismissError: () => void
}

export const TransactionsContext = createContext<TransactionsContextValue | null>(null)
