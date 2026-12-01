import { useContext } from 'react'
import { BudgetsContext } from '../contexts/budgets/BudgetsContext'
export function useBudgets() {
  const context = useContext(BudgetsContext)
  if (!context) throw new Error('useBudgets deve ser usado dentro de BudgetsProvider.')
  return context
}
