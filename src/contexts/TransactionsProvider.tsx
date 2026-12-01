import { useCallback, useEffect, useMemo, useReducer } from 'react'
import type { ReactNode } from 'react'
import type { TransactionChanges, TransactionDraft } from '../types/transaction'
import { transactionRepository } from '../services/transactions'
import type { TransactionRepositoryPort } from '../services/transactions/transactionRepository'
import { initialTransactionsState, transactionsReducer } from './transactionsReducer'
import { TransactionsContext } from './TransactionsContext'

export function TransactionsProvider({ children, repository = transactionRepository }: { children: ReactNode; repository?: TransactionRepositoryPort }) {
  const [state, dispatch] = useReducer(transactionsReducer, initialTransactionsState)
  const reloadTransactions = useCallback(() => {
    dispatch({ type: 'load-start' })
    try { const transactions = repository.getAll(); dispatch({ type: 'load-success', transactions }); return transactions }
    catch (error) { dispatch({ type: 'load-failure', message: error instanceof Error ? error.message : 'Não foi possível recuperar as transações.' }); throw error }
  }, [repository])
  useEffect(() => { try { reloadTransactions() } catch { /* the visible error is stored in context */ } }, [reloadTransactions])

  const addTransaction = useCallback((input: TransactionDraft) => {
    try { const transaction = repository.create(input); dispatch({ type: 'create', transaction }); return transaction }
    catch (error) { dispatch({ type: 'operation-failure', message: error instanceof Error ? error.message : 'Não foi possível salvar a transação.' }); throw error }
  }, [repository])
  const editTransaction = useCallback((id: string, changes: TransactionChanges) => {
    try { const transaction = repository.update(id, changes); dispatch({ type: 'update', transaction }); return transaction }
    catch (error) { dispatch({ type: 'operation-failure', message: error instanceof Error ? error.message : 'Não foi possível atualizar a transação.' }); throw error }
  }, [repository])
  const deleteTransaction = useCallback((id: string) => {
    try { repository.delete(id); dispatch({ type: 'delete', id }) }
    catch (error) { dispatch({ type: 'operation-failure', message: error instanceof Error ? error.message : 'Não foi possível excluir a transação.' }); throw error }
  }, [repository])
  const clearTransactions = useCallback(() => {
    try { repository.clear(); dispatch({ type: 'clear' }) }
    catch (error) { dispatch({ type: 'operation-failure', message: error instanceof Error ? error.message : 'Não foi possível limpar as transações.' }); throw error }
  }, [repository])
  const dismissError = useCallback(() => dispatch({ type: 'clear-error' }), [])
  const value = useMemo(() => ({ transactions: state.transactions, status: state.status, error: state.error, reloadTransactions, addTransaction, editTransaction, deleteTransaction, clearTransactions, dismissError }), [state, reloadTransactions, addTransaction, editTransaction, deleteTransaction, clearTransactions, dismissError])
  return <TransactionsContext.Provider value={value}>{children}</TransactionsContext.Provider>
}
