import { lazy, Suspense } from 'react'
import { useRoutes } from 'react-router'
import './App.css'
import { AppLayout } from './layouts/AppLayout'

const DashboardPage = lazy(() => import('./pages/Dashboard').then((module) => ({ default: module.DashboardPage })))
const TransactionsPage = lazy(() => import('./pages/Transactions').then((module) => ({ default: module.TransactionsPage })))
const IncomePage = lazy(() => import('./pages/Income').then((module) => ({ default: module.IncomePage })))
const ExpensesPage = lazy(() => import('./pages/Expenses').then((module) => ({ default: module.ExpensesPage })))
const CategoriesPage = lazy(() => import('./pages/Categories').then((module) => ({ default: module.CategoriesPage })))
const BudgetsPage = lazy(() => import('./pages/Budgets').then((module) => ({ default: module.BudgetsPage })))
const GoalsPage = lazy(() => import('./pages/Goals').then((module) => ({ default: module.GoalsPage })))
const ReportsPage = lazy(() => import('./pages/Reports').then((module) => ({ default: module.ReportsPage })))
const SettingsPage = lazy(() => import('./pages/Settings').then((module) => ({ default: module.SettingsPage })))
const NotFoundPage = lazy(() => import('./pages/NotFound').then((module) => ({ default: module.NotFoundPage })))

function RouteLoading() {
  return <div className="route-loading" role="status"><span className="route-loader" />Carregando página…</div>
}

export default function App() {
  const routes = useRoutes([{ path: '/', element: <AppLayout />, children: [
    { index: true, element: <DashboardPage /> },
    { path: 'transactions', element: <TransactionsPage /> },
    { path: 'income', element: <IncomePage /> },
    { path: 'expenses', element: <ExpensesPage /> },
    { path: 'categories', element: <CategoriesPage /> },
    { path: 'budgets', element: <BudgetsPage /> },
    { path: 'goals', element: <GoalsPage /> },
    { path: 'reports', element: <ReportsPage /> },
    { path: 'settings', element: <SettingsPage /> },
    { path: '*', element: <NotFoundPage /> },
  ] }])
  return <Suspense fallback={<RouteLoading />}>{routes}</Suspense>
}

