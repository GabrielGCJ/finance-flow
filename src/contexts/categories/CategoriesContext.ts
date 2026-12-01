import { createContext } from 'react'
import type { Category, CategoryDraft, CategoryType } from '../../types/category'

export type CategoriesContextValue = {
  categories: Category[]
  status: 'loading' | 'ready' | 'error'
  error: string | null
  getCategoryById: (id: string) => Category | undefined
  getCategoriesByType: (type: CategoryType) => Category[]
  reloadCategories: () => Category[]
  createCategory: (draft: CategoryDraft) => Category
  updateCategory: (id: string, draft: CategoryDraft) => Category
  deleteCategory: (id: string) => void
  dismissCategoryError: () => void
}
export const CategoriesContext = createContext<CategoriesContextValue | null>(null)
