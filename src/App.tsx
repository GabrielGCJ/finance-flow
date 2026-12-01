import { useRoutes } from 'react-router'
import './App.css'
import { AppLayout } from './layouts/AppLayout'
import { DashboardPage } from './pages/Dashboard'
import { TransactionsPage } from './pages/Transactions'
import { IncomePage } from './pages/Income'
import { ExpensesPage } from './pages/Expenses'
import { CategoriesPage } from './pages/Categories'
import { BudgetsPage } from './pages/Budgets'
import { GoalsPage } from './pages/Goals'
import { SettingsPage } from './pages/Settings'
import { NotFoundPage } from './pages/NotFound'

export default function App() {
  return useRoutes([{ path: '/', element: <AppLayout />, children: [
    { index: true, element: <DashboardPage /> },
    { path: 'transactions', element: <TransactionsPage /> },
    { path: 'income', element: <IncomePage /> },
    { path: 'expenses', element: <ExpensesPage /> },
    { path: 'categories', element: <CategoriesPage /> },
    { path: 'budgets', element: <BudgetsPage /> },
    { path: 'goals', element: <GoalsPage /> },
    { path: 'settings', element: <SettingsPage /> },
    { path: '*', element: <NotFoundPage /> },
  ] }])
}

