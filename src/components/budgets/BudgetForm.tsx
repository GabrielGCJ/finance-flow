import { useState } from 'react'
import type { FormEvent } from 'react'
import { budgetDraftSchema } from '../../types/budget'
import type { Budget, BudgetDraft } from '../../types/budget'
import { useCategories } from '../../hooks/useCategories'
import { parseBrazilianAmount } from '../transactions/transactionView'
import { formatCurrency } from '../../utils/currency'

const months = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro']
export function BudgetForm({ budget, month, year, error, busy, onCancel, onSave }: { budget?: Budget; month: number; year: number; error: string; busy: boolean; onCancel: () => void; onSave: (draft: BudgetDraft) => void }) {
  const { categories } = useCategories()
  const [categoryId, setCategoryId] = useState(budget?.categoryId ?? '')
  const [limit, setLimit] = useState(budget ? (budget.limitAmount / 100).toFixed(2).replace('.', ',') : '')
  const [selectedMonth, setSelectedMonth] = useState(budget?.month ?? month)
  const [selectedYear, setSelectedYear] = useState(budget?.year ?? year)
  const [validationError, setValidationError] = useState('')
  const expenses = categories.filter((category) => category.type === 'expense')
  const years = Array.from(new Set([year - 1, year, year + 1, budget?.year].filter((item): item is number => typeof item === 'number'))).sort((a, b) => a - b)
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const draft = { categoryId, limitAmount: parseBrazilianAmount(limit), month: selectedMonth, year: selectedYear }
    const parsed = budgetDraftSchema.safeParse(draft)
    if (!parsed.success) { setValidationError(parsed.error.issues[0]?.message ?? 'Confira os dados do orçamento.'); return }
    if (!expenses.some((category) => category.id === categoryId)) { setValidationError('Escolha uma categoria de despesa.'); return }
    setValidationError(''); onSave(parsed.data)
  }
  return <form className="budget-form" onSubmit={submit} noValidate>
    <label className="transaction-field">Categoria de despesa<select value={categoryId} onChange={(event) => setCategoryId(event.target.value)} aria-invalid={!!validationError}><option value="">Selecione uma categoria</option>{expenses.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
    <label className="transaction-field">Limite mensal (R$)<input inputMode="decimal" value={limit} onChange={(event) => setLimit(event.target.value)} placeholder="0,00" aria-invalid={!!validationError} /><small className="budget-field-hint">Valores salvos em centavos. Exemplo: {formatCurrency(125000)}.</small></label>
    <div className="transaction-field-grid"><label className="transaction-field">Mês<select value={selectedMonth} onChange={(event) => setSelectedMonth(Number(event.target.value))}>{months.map((name, index) => <option key={name} value={index + 1}>{name}</option>)}</select></label><label className="transaction-field">Ano<select value={selectedYear} onChange={(event) => setSelectedYear(Number(event.target.value))}>{years.map((option) => <option key={option} value={option}>{option}</option>)}</select></label></div>
    {(validationError || error) && <div className="transaction-feedback error" role="alert">{validationError || error}</div>}
    <div className="transaction-form-actions"><button type="button" className="secondary-action" onClick={onCancel} disabled={busy}>Cancelar</button><button type="submit" className="primary-action" disabled={busy}>{busy ? 'Salvando…' : budget ? 'Salvar alterações' : 'Criar orçamento'}</button></div>
  </form>
}
