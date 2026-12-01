import { useCallback, useEffect, useMemo, useReducer } from 'react'
import type { ReactNode } from 'react'
import type { Transaction, TransactionChanges, TransactionDraft } from '../types/transaction'
import { transactionRepository } from '../services/transactions'
import type { TransactionRepositoryPort } from '../services/transactions/transactionRepository'
import { initialTransactionsState, transactionsReducer } from './transactionsReducer'
import { TransactionsContext } from './TransactionsContext'
import { useCategories } from '../hooks/useCategories'

export function TransactionsProvider({ children, repository = transactionRepository }: { children: ReactNode; repository?: TransactionRepositoryPort }) {
  const { getCategoryById } = useCategories()
  const [state, dispatch] = useReducer(transactionsReducer, initialTransactionsState)
  const reloadTransactions = useCallback(() => {
    dispatch({ type: 'load-start' })
    try { const transactions = repository.getAll(); dispatch({ type: 'load-success', transactions }); return transactions }
    catch (error) { dispatch({ type: 'load-failure', message: error instanceof Error ? error.message : 'Não foi possível recuperar as transações.' }); throw error }
  }, [repository])
  useEffect(() => { try { reloadTransactions() } catch { /* the visible error is stored in context */ } }, [reloadTransactions])

  const addTransaction = useCallback((input: TransactionDraft) => {
    try { const category = getCategoryById(input.categoryId); if (!category || category.type !== input.type) throw new Error('Selecione uma categoria existente e compatível com a transação.'); const transaction = repository.create(input); dispatch({ type: 'create', transaction }); return transaction }
    catch (error) { dispatch({ type: 'operation-failure', message: error instanceof Error ? error.message : 'Não foi possível salvar a transação.' }); throw error }
  }, [repository, getCategoryById])
  const editTransaction = useCallback((id: string, changes: TransactionChanges) => {
    try { const current = repository.getById(id); const type = changes.type ?? current?.type; const categoryId = changes.categoryId ?? current?.categoryId; const category = categoryId ? getCategoryById(categoryId) : undefined; if (!current || !category || category.type !== type) throw new Error('Selecione uma categoria existente e compatível com a transação.'); const transaction = repository.update(id, changes); dispatch({ type: 'update', transaction }); return transaction }
    catch (error) { dispatch({ type: 'operation-failure', message: error instanceof Error ? error.message : 'Não foi possível atualizar a transação.' }); throw error }
  }, [repository, getCategoryById])
  const deleteTransaction = useCallback((id: string) => {
    try { repository.delete(id); dispatch({ type: 'delete', id }) }
    catch (error) { dispatch({ type: 'operation-failure', message: error instanceof Error ? error.message : 'Não foi possível excluir a transação.' }); throw error }
  }, [repository])
  const reassignTransactionsCategory = useCallback((categoryId: string, destinationId: string, type: 'income' | 'expense') => {
    try { const source = getCategoryById(categoryId); const destination = getCategoryById(destinationId); if (!source || !destination || source.type !== type || destination.type !== type || source.id === destination.id) throw new Error('Escolha uma categoria de destino diferente e compatível.'); const originals = repository.getAll().filter((transaction) => transaction.categoryId === categoryId); const transactions = repository.reassignCategory(categoryId, destinationId, type); dispatch({ type: 'replace-all', transactions }); return originals }
    catch (error) { dispatch({ type: 'operation-failure', message: error instanceof Error ? error.message : 'Não foi possível reatribuir as transações.' }); throw error }
  }, [repository, getCategoryById])
  const restoreTransactionCategories = useCallback((originals: Transaction[]) => {
    try { const transactions = repository.restoreCategoryAssignments(originals); dispatch({ type: 'replace-all', transactions }) }
    catch (error) { dispatch({ type: 'operation-failure', message: error instanceof Error ? error.message : 'Não foi possível restaurar as categorias das transações.' }); throw error }
  }, [repository])
  const clearTransactions = useCallback(() => {
    try { repository.clear(); dispatch({ type: 'clear' }) }
    catch (error) { dispatch({ type: 'operation-failure', message: error instanceof Error ? error.message : 'Não foi possível limpar as transações.' }); throw error }
  }, [repository])
  const dismissError = useCallback(() => dispatch({ type: 'clear-error' }), [])
  const value = useMemo(() => ({ transactions: state.transactions, status: state.status, error: state.error, reloadTransactions, addTransaction, editTransaction, deleteTransaction, reassignTransactionsCategory, restoreTransactionCategories, clearTransactions, dismissError }), [state, reloadTransactions, addTransaction, editTransaction, deleteTransaction, reassignTransactionsCategory, restoreTransactionCategories, clearTransactions, dismissError])
  return <TransactionsContext.Provider value={value}>{children}</TransactionsContext.Provider>
}
