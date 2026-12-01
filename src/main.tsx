import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './index.css'
import App from './App.tsx'
import { TransactionsProvider } from './contexts/TransactionsProvider'

createRoot(document.getElementById('root')!).render(
  <StrictMode><TransactionsProvider><BrowserRouter><App /></BrowserRouter></TransactionsProvider></StrictMode>,
)


