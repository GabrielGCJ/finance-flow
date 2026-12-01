import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './index.css'
import App from './App.tsx'
import { TransactionsProvider } from './contexts/TransactionsProvider'
import { CategoriesProvider } from './contexts/categories/CategoriesProvider'
import { BudgetsProvider } from './contexts/budgets/BudgetsProvider'

createRoot(document.getElementById('root')!).render(
  <StrictMode><CategoriesProvider><TransactionsProvider><BudgetsProvider><BrowserRouter><App /></BrowserRouter></BudgetsProvider></TransactionsProvider></CategoriesProvider></StrictMode>,
)


