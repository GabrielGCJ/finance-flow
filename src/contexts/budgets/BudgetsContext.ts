import { createContext } from 'react'
import type { Budget, BudgetDraft } from '../../types/budget'
export type BudgetsContextValue = {
  budgets: Budget[]
  status: 'loading' | 'ready' | 'error'
  error: string | null
  reloadBudgets: () => Budget[]
  createBudget: (draft: BudgetDraft) => Budget
  updateBudget: (id: string, draft: BudgetDraft) => Budget
  deleteBudget: (id: string) => void
  reassignBudgetCategory: (categoryId: string, destinationId: string) => Budget[]
  restoreBudgetCategories: (originals: Budget[]) => void
  dismissBudgetError: () => void
}
export const BudgetsContext = createContext<BudgetsContextValue | null>(null)
