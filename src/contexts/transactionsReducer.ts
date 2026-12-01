import type { Transaction } from '../types/transaction'

export type TransactionsStatus = 'loading' | 'ready' | 'error'
export type TransactionsState = { transactions: Transaction[]; status: TransactionsStatus; error: string | null }
export type TransactionsAction =
  | { type: 'load-start' }
  | { type: 'load-success'; transactions: Transaction[] }
  | { type: 'load-failure'; message: string }
  | { type: 'create'; transaction: Transaction }
  | { type: 'update'; transaction: Transaction }
  | { type: 'delete'; id: string }
  | { type: 'replace-all'; transactions: Transaction[] }
  | { type: 'clear' }
  | { type: 'operation-failure'; message: string }
  | { type: 'clear-error' }

export const initialTransactionsState: TransactionsState = { transactions: [], status: 'loading', error: null }

export function transactionsReducer(state: TransactionsState, action: TransactionsAction): TransactionsState {
  switch (action.type) {
    case 'load-start': return { ...state, status: 'loading', error: null }
    case 'load-success': return { transactions: action.transactions, status: 'ready', error: null }
    case 'load-failure': return { ...state, status: 'error', error: action.message }
    case 'create': return { ...state, transactions: [...state.transactions, action.transaction], error: null }
    case 'update': return { ...state, transactions: state.transactions.map((transaction) => transaction.id === action.transaction.id ? action.transaction : transaction), error: null }
    case 'delete': return { ...state, transactions: state.transactions.filter((transaction) => transaction.id !== action.id), error: null }
    case 'replace-all': return { ...state, transactions: action.transactions, error: null }
    case 'clear': return { transactions: [], status: 'ready', error: null }
    case 'operation-failure': return { ...state, error: action.message }
    case 'clear-error': return { ...state, error: null }
  }
}
