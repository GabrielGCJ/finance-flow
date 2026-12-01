import { useState } from 'react'
import type { FormEvent } from 'react'
import type { CSSProperties } from 'react'
import { categoryDraftSchema } from '../../types/category'
import type { Category, CategoryDraft, CategoryType } from '../../types/category'
import { CategoryIcon } from './CategoryIcon'
import { CATEGORY_ICONS } from './categoryIcons'

const palette = ['#70d6a0', '#73b7ea', '#b69aea', '#ebbf70', '#e9a46e', '#8da9ed', '#d88ead', '#74c5bf', '#d5a2e2', '#df8a78', '#ef9b89', '#a9b7ad']
export function CategoryForm({ category, initialType, onSave, onCancel, busy, error }: { category?: Category; initialType: CategoryType; onSave: (draft: CategoryDraft) => void; onCancel: () => void; busy: boolean; error: string }) {
  const [name, setName] = useState(category?.name ?? '')
  const [type, setType] = useState<CategoryType>(category?.type ?? initialType)
  const [color, setColor] = useState(category?.color ?? (initialType === 'income' ? '#70d6a0' : '#e9a46e'))
  const [icon, setIcon] = useState<Category['icon']>(category?.icon ?? (initialType === 'income' ? 'Wallet' : 'Tag'))
  const [validationError, setValidationError] = useState('')
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const parsed = categoryDraftSchema.safeParse({ name, type, color, icon })
    if (!parsed.success) { setValidationError(parsed.error.issues[0]?.message ?? 'Confira os campos informados.'); return }
    setValidationError('')
    onSave({ ...parsed.data, name: parsed.data.name.trim().replace(/\s+/g, ' ') })
  }
  return <form className="category-form" onSubmit={submit} noValidate>
    <label className="transaction-field">Nome da categoria<input autoFocus maxLength={40} value={name} onChange={(event) => setName(event.target.value)} placeholder="Ex.: Pets" aria-invalid={!!validationError} />{validationError && <small className="field-error">{validationError}</small>}</label>
    <label className="transaction-field">Tipo<select value={type} onChange={(event) => setType(event.target.value as CategoryType)}><option value="income">Receita</option><option value="expense">Despesa</option></select></label>
    <fieldset className="category-fieldset"><legend>Cor</legend><div className="category-color-options">{palette.map((option) => <button key={option} type="button" className={color.toLowerCase() === option ? 'active' : ''} style={{ '--category-color': option } as CSSProperties} onClick={() => setColor(option)} aria-label={`Selecionar cor ${option}`} aria-pressed={color.toLowerCase() === option} />)}<label className="custom-color-picker" title="Escolher outra cor"><input type="color" value={color} onChange={(event) => setColor(event.target.value)} aria-label="Escolher cor personalizada" /><span>+</span></label></div></fieldset>
    <label className="transaction-field">Ícone<select value={icon} onChange={(event) => setIcon(event.target.value as Category['icon'])}>{CATEGORY_ICONS.map((item) => <option key={item.name} value={item.name}>{item.label}</option>)}</select></label>
    <div className="category-preview"><span style={{ backgroundColor: `${color}20`, color, borderColor: `${color}55` }}><CategoryIcon name={icon} size={19} /></span><div><small>PRÉVIA</small><strong>{name.trim() || 'Nome da categoria'}</strong></div><em>{type === 'income' ? 'Receita' : 'Despesa'}</em></div>
    {error && <div className="transaction-feedback error" role="alert">{error}</div>}
    <div className="transaction-form-actions"><button type="button" className="secondary-action" onClick={onCancel} disabled={busy}>Cancelar</button><button type="submit" className="primary-action" disabled={busy}>{busy ? 'Salvando…' : category ? 'Salvar alterações' : 'Criar categoria'}</button></div>
  </form>
}
