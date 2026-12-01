import { useCallback, useEffect, useMemo, useReducer } from 'react'
import type { ReactNode } from 'react'
import type { Category, CategoryDraft, CategoryType } from '../../types/category'
import { categoryRepository } from '../../services/categories'
import type { CategoryRepositoryPort } from '../../services/categories/categoryRepository'
import { CategoriesContext } from './CategoriesContext'

type State = { categories: Category[]; status: 'loading' | 'ready' | 'error'; error: string | null }
type Action = { type: 'loaded'; categories: Category[] } | { type: 'failed'; error: string } | { type: 'created' | 'updated'; category: Category } | { type: 'deleted'; id: string } | { type: 'clear-error' }
const initialState: State = { categories: [], status: 'loading', error: null }
function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'loaded': return { categories: action.categories, status: 'ready', error: null }
    case 'failed': return { ...state, status: 'error', error: action.error }
    case 'created': return { ...state, categories: [...state.categories, action.category], error: null }
    case 'updated': return { ...state, categories: state.categories.map((item) => item.id === action.category.id ? action.category : item), error: null }
    case 'deleted': return { ...state, categories: state.categories.filter((item) => item.id !== action.id), error: null }
    case 'clear-error': return { ...state, error: null }
  }
}
export function CategoriesProvider({ children, repository = categoryRepository }: { children: ReactNode; repository?: CategoryRepositoryPort }) {
  const [state, dispatch] = useReducer(reducer, initialState)
  const reloadCategories = useCallback(() => { try { const categories = repository.getAll(); dispatch({ type: 'loaded', categories }); return categories } catch (error) { dispatch({ type: 'failed', error: error instanceof Error ? error.message : 'Não foi possível carregar as categorias.' }); throw error } }, [repository])
  useEffect(() => { try { reloadCategories() } catch { /* visible error lives in context */ } }, [reloadCategories])
  const createCategory = useCallback((draft: CategoryDraft) => { try { const category = repository.create(draft); dispatch({ type: 'created', category }); return category } catch (error) { dispatch({ type: 'failed', error: error instanceof Error ? error.message : 'Não foi possível criar a categoria.' }); throw error } }, [repository])
  const updateCategory = useCallback((id: string, draft: CategoryDraft) => { try { const category = repository.update(id, draft); dispatch({ type: 'updated', category }); return category } catch (error) { dispatch({ type: 'failed', error: error instanceof Error ? error.message : 'Não foi possível atualizar a categoria.' }); throw error } }, [repository])
  const deleteCategory = useCallback((id: string) => { try { repository.delete(id); dispatch({ type: 'deleted', id }) } catch (error) { dispatch({ type: 'failed', error: error instanceof Error ? error.message : 'Não foi possível excluir a categoria.' }); throw error } }, [repository])
  const getCategoryById = useCallback((id: string) => state.categories.find((category) => category.id === id), [state.categories])
  const getCategoriesByType = useCallback((type: CategoryType) => state.categories.filter((category) => category.type === type), [state.categories])
  const dismissCategoryError = useCallback(() => dispatch({ type: 'clear-error' }), [])
  const value = useMemo(() => ({ ...state, getCategoryById, getCategoriesByType, reloadCategories, createCategory, updateCategory, deleteCategory, dismissCategoryError }), [state, getCategoryById, getCategoriesByType, reloadCategories, createCategory, updateCategory, deleteCategory, dismissCategoryError])
  return <CategoriesContext.Provider value={value}>{children}</CategoriesContext.Provider>
}
