import { useCallback, useEffect, useMemo, useReducer } from 'react'
import type { ReactNode } from 'react'
import { budgetRepository } from '../../services/budgets'
import type { BudgetRepositoryPort } from '../../services/budgets/budgetRepository'
import type { Budget, BudgetDraft } from '../../types/budget'
import { useCategories } from '../../hooks/useCategories'
import { BudgetsContext } from './BudgetsContext'
type State = { budgets: Budget[]; status: 'loading' | 'ready' | 'error'; error: string | null }
type Action = { type: 'loaded'; budgets: Budget[] } | { type: 'failed'; error: string } | { type: 'created' | 'updated'; budget: Budget } | { type: 'deleted'; id: string } | { type: 'replace-all'; budgets: Budget[] } | { type: 'clear-error' }
const initialState: State = { budgets: [], status: 'loading', error: null }
function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'loaded': return { budgets: action.budgets, status: 'ready', error: null }
    case 'failed': return { ...state, status: 'error', error: action.error }
    case 'created': return { ...state, budgets: [...state.budgets, action.budget], error: null }
    case 'updated': return { ...state, budgets: state.budgets.map((item) => item.id === action.budget.id ? action.budget : item), error: null }
    case 'deleted': return { ...state, budgets: state.budgets.filter((item) => item.id !== action.id), error: null }
    case 'replace-all': return { ...state, budgets: action.budgets, error: null }
    case 'clear-error': return { ...state, error: null }
  }
}
export function BudgetsProvider({ children, repository = budgetRepository }: { children: ReactNode; repository?: BudgetRepositoryPort }) {
  const { getCategoryById, status: categoriesStatus } = useCategories()
  const [state, dispatch] = useReducer(reducer, initialState)
  const reloadBudgets = useCallback(() => {
    try {
      const budgets = repository.getAll()
      for (const budget of budgets) { const category = getCategoryById(budget.categoryId); if (!category || category.type !== 'expense') throw new Error('Há um orçamento associado a uma categoria de despesa inexistente ou incompatível.') }
      dispatch({ type: 'loaded', budgets }); return budgets
    } catch (error) { dispatch({ type: 'failed', error: error instanceof Error ? error.message : 'Não foi possível carregar os orçamentos.' }); throw error }
  }, [repository, getCategoryById])
  useEffect(() => {
    if (categoriesStatus === 'error') { dispatch({ type: 'failed', error: 'Não foi possível validar as categorias dos orçamentos.' }); return }
    if (categoriesStatus === 'ready') { try { reloadBudgets() } catch { /* visible error lives in context */ } }
  }, [reloadBudgets, categoriesStatus])
  const createBudget = useCallback((draft: BudgetDraft) => { try { const category = getCategoryById(draft.categoryId); if (!category || category.type !== 'expense') throw new Error('Orçamentos só podem ser associados a categorias de despesa existentes.'); const budget = repository.create(draft); dispatch({ type: 'created', budget }); return budget } catch (error) { dispatch({ type: 'failed', error: error instanceof Error ? error.message : 'Não foi possível criar o orçamento.' }); throw error } }, [repository, getCategoryById])
  const updateBudget = useCallback((id: string, draft: BudgetDraft) => { try { const category = getCategoryById(draft.categoryId); if (!category || category.type !== 'expense') throw new Error('Orçamentos só podem ser associados a categorias de despesa existentes.'); const budget = repository.update(id, draft); dispatch({ type: 'updated', budget }); return budget } catch (error) { dispatch({ type: 'failed', error: error instanceof Error ? error.message : 'Não foi possível atualizar o orçamento.' }); throw error } }, [repository, getCategoryById])
  const deleteBudget = useCallback((id: string) => { try { repository.delete(id); dispatch({ type: 'deleted', id }) } catch (error) { dispatch({ type: 'failed', error: error instanceof Error ? error.message : 'Não foi possível excluir o orçamento.' }); throw error } }, [repository])
  const reassignBudgetCategory = useCallback((categoryId: string, destinationId: string) => { try { const from = getCategoryById(categoryId); const to = getCategoryById(destinationId); if (!from || from.type !== 'expense' || !to || to.type !== 'expense' || from.id === to.id) throw new Error('O destino precisa ser outra categoria de despesa.'); const originals = repository.getAll().filter((budget) => budget.categoryId === categoryId); const budgets = repository.reassignCategory(categoryId, destinationId); dispatch({ type: 'replace-all', budgets }); return originals } catch (error) { dispatch({ type: 'failed', error: error instanceof Error ? error.message : 'Não foi possível atualizar os vínculos dos orçamentos.' }); throw error } }, [repository, getCategoryById])
  const restoreBudgetCategories = useCallback((originals: Budget[]) => { try { const budgets = repository.restoreCategoryAssignments(originals); dispatch({ type: 'replace-all', budgets }) } catch (error) { dispatch({ type: 'failed', error: error instanceof Error ? error.message : 'Não foi possível restaurar os vínculos dos orçamentos.' }); throw error } }, [repository])
  const dismissBudgetError = useCallback(() => dispatch({ type: 'clear-error' }), [])
  const value = useMemo(() => ({ ...state, reloadBudgets, createBudget, updateBudget, deleteBudget, reassignBudgetCategory, restoreBudgetCategories, dismissBudgetError }), [state, reloadBudgets, createBudget, updateBudget, deleteBudget, reassignBudgetCategory, restoreBudgetCategories, dismissBudgetError])
  return <BudgetsContext.Provider value={value}>{children}</BudgetsContext.Provider>
}
