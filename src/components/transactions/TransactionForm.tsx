import { useState } from 'react'
import type { FormEvent } from 'react'
import { transactionDraftSchema } from '../../types/transaction'
import type { Transaction, TransactionDraft, TransactionType } from '../../types/transaction'
import { toDateOnly } from '../../utils/date'
import { parseBrazilianAmount } from './transactionView'
import { useCategories } from '../../hooks/useCategories'
type FormValues = { description: string; amount: string; type: TransactionType; categoryId: string; date: string; notes: string }
const today = () => toDateOnly(new Date())
function initialValues(transaction?: Transaction, forcedType?: TransactionType): FormValues { return { description: transaction?.description ?? '', amount: transaction ? (transaction.amount / 100).toFixed(2).replace('.', ',') : '', type: forcedType ?? transaction?.type ?? 'expense', categoryId: transaction?.categoryId ?? '', date: transaction?.date ?? today(), notes: transaction?.notes ?? '' } }
export function TransactionForm({ transaction, forcedType, onSave, onCancel, busy }: { transaction?: Transaction; forcedType?: TransactionType; onSave: (draft: TransactionDraft) => void; onCancel: () => void; busy: boolean }) {
  const [values, setValues] = useState(() => initialValues(transaction, forcedType))
  const [errors, setErrors] = useState<Record<string, string>>({})
  const { categories: allCategories } = useCategories()
  const categories = allCategories.filter((category) => category.type === values.type)
  function change<K extends keyof FormValues>(key: K, value: FormValues[K]) { setValues((previous) => ({ ...previous, [key]: value, ...(key === 'type' ? { categoryId: '' } : {}) })); setErrors((previous) => ({ ...previous, [key]: '', ...(key === 'type' ? { categoryId: '' } : {}) })) }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const draft = { ...values, amount: parseBrazilianAmount(values.amount) }
    const parsed = transactionDraftSchema.safeParse(draft)
    const nextErrors: Record<string, string> = {}
    if (!parsed.success) for (const issue of parsed.error.issues) if (issue.path[0]) nextErrors[String(issue.path[0])] = issue.message
    if (!categories.some((category) => category.id === draft.categoryId)) nextErrors.categoryId = 'Selecione uma categoria compatível com o tipo.'
    if (values.description.length > 80) nextErrors.description = 'Use no máximo 80 caracteres.'
    if (values.notes.length > 500) nextErrors.notes = 'Use no máximo 500 caracteres.'
    setErrors(nextErrors)
    if (!parsed.success || Object.keys(nextErrors).length) return
    onSave({ ...parsed.data, description: parsed.data.description.slice(0, 80), notes: parsed.data.notes?.slice(0, 500) })
  }
  return <form className="transaction-form" onSubmit={submit} noValidate>
    <div className="transaction-type-switch" role="group" aria-label="Tipo de movimentação">{(['expense', 'income'] as const).map((type) => <button key={type} type="button" className={values.type === type ? `selected ${type}` : ''} aria-pressed={values.type === type} onClick={() => change('type', type)}>{type === 'income' ? 'Receita' : 'Despesa'}</button>)}</div>
    <label className="transaction-field">Descrição<input autoFocus maxLength={80} value={values.description} onChange={(event) => change('description', event.target.value)} placeholder="Ex.: Mercado da semana" aria-invalid={!!errors.description} />{errors.description && <small className="field-error">{errors.description}</small>}</label>
    <div className="transaction-field-grid"><label className="transaction-field">Valor (R$)<input inputMode="decimal" value={values.amount} onChange={(event) => change('amount', event.target.value)} placeholder="0,00" aria-invalid={!!errors.amount} />{errors.amount && <small className="field-error">{errors.amount}</small>}</label><label className="transaction-field">Data<input type="date" max={today()} value={values.date} onChange={(event) => change('date', event.target.value)} aria-invalid={!!errors.date} />{errors.date && <small className="field-error">{errors.date}</small>}</label></div>
    <label className="transaction-field">Categoria<select value={values.categoryId} onChange={(event) => change('categoryId', event.target.value)} aria-invalid={!!errors.categoryId}><option value="">Selecione uma categoria</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select>{errors.categoryId && <small className="field-error">{errors.categoryId}</small>}</label>
    <label className="transaction-field">Observações <span>(opcional)</span><textarea rows={3} maxLength={500} value={values.notes} onChange={(event) => change('notes', event.target.value)} placeholder="Adicione um detalhe, se quiser" aria-invalid={!!errors.notes} />{errors.notes && <small className="field-error">{errors.notes}</small>}</label>
    <div className="transaction-form-actions"><button type="button" className="secondary-action" onClick={onCancel} disabled={busy}>Cancelar</button><button type="submit" className="primary-action" disabled={busy}>{busy ? 'Salvando…' : transaction ? 'Salvar alterações' : 'Salvar transação'}</button></div>
  </form>
}
