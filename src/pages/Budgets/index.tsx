import { useMemo, useState } from 'react'
import { Edit2, Target, Trash2, X } from 'lucide-react'
import { BudgetForm } from '../../components/budgets/BudgetForm'
import { CategoryIcon } from '../../components/categories/CategoryIcon'
import { EmptyState, PageHeader, SectionCard } from '../../components/ui/PageElements'
import { useBudgets } from '../../hooks/useBudgets'
import { useCategories } from '../../hooks/useCategories'
import { useTransactions } from '../../hooks/useTransactions'
import type { Budget, BudgetDraft } from '../../types/budget'
import { formatCurrency } from '../../utils/currency'
import { calculateBudgetProgress } from '../../utils/budgetCalculations'

type Modal = { kind: 'form'; budget?: Budget } | { kind: 'delete'; budget: Budget } | null
const months = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro']
const today = new Date()
const statusLabel = { normal: 'Dentro do limite', attention: 'Atenção', exceeded: 'Limite excedido' }
export function BudgetsPage() {
  const { budgets, status, error, createBudget, updateBudget, deleteBudget, dismissBudgetError } = useBudgets()
  const { categories } = useCategories()
  const { transactions } = useTransactions()
  const [month, setMonth] = useState(today.getMonth() + 1)
  const [year, setYear] = useState(today.getFullYear())
  const [modal, setModal] = useState<Modal>(null)
  const [busy, setBusy] = useState(false)
  const [operationError, setOperationError] = useState('')
  const [feedback, setFeedback] = useState('')
  const years = Array.from(new Set([today.getFullYear() - 1, today.getFullYear(), today.getFullYear() + 1, ...budgets.map((item) => item.year)])).sort((a, b) => a - b)
  const selected = useMemo(() => budgets.filter((budget) => budget.month === month && budget.year === year).map((budget) => calculateBudgetProgress(budget, transactions, categories)).sort((a, b) => (a.category?.name ?? '').localeCompare(b.category?.name ?? '', 'pt-BR')), [budgets, month, year, categories, transactions])
  const totalLimit = selected.reduce((sum, item) => sum + item.budget.limitAmount, 0)
  const totalSpent = selected.reduce((sum, item) => sum + item.spent, 0)
  const close = () => { if (!busy) setModal(null) }
  function save(draft: BudgetDraft) {
    if (busy) return
    setBusy(true); setOperationError(''); dismissBudgetError()
    try { if (modal?.kind === 'form' && modal.budget) { updateBudget(modal.budget.id, draft); setFeedback('Orçamento atualizado com sucesso.') } else { createBudget(draft); setFeedback('Orçamento criado com sucesso.') }; setModal(null) }
    catch (failure) { setOperationError(failure instanceof Error ? failure.message : 'Não foi possível salvar o orçamento.') }
    finally { setBusy(false) }
  }
  function remove() {
    if (modal?.kind !== 'delete' || busy) return
    setBusy(true); setOperationError(''); dismissBudgetError()
    try { deleteBudget(modal.budget.id); setModal(null); setFeedback('Orçamento excluído com sucesso.') }
    catch (failure) { setOperationError(failure instanceof Error ? failure.message : 'Não foi possível excluir o orçamento.') }
    finally { setBusy(false) }
  }
  return <div className="page-container budget-page">
    <PageHeader eyebrow="PLANEJAMENTO" title="Orçamentos" description="Defina limites por categoria e acompanhe o ritmo dos seus gastos." actionLabel="Criar orçamento" onAction={() => { setFeedback(''); setOperationError(''); setModal({ kind: 'form' }) }} />
    {feedback && <div className="transaction-feedback" role="status">{feedback}<button type="button" onClick={() => setFeedback('')} aria-label="Dispensar mensagem"><X size={14} /></button></div>}
    {error && <div className="transaction-feedback error" role="alert">{error}<button type="button" onClick={dismissBudgetError} aria-label="Dispensar erro"><X size={14} /></button></div>}
    <div className="budget-filter-row"><label className="transaction-field">Mês<select value={month} onChange={(event) => setMonth(Number(event.target.value))}>{months.map((label, index) => <option key={label} value={index + 1}>{label}</option>)}</select></label><label className="transaction-field">Ano<select value={year} onChange={(event) => setYear(Number(event.target.value))}>{years.map((item) => <option key={item} value={item}>{item}</option>)}</select></label></div>
    <div className="budget-overview-cards"><article><span>Limite total</span><strong>{formatCurrency(totalLimit)}</strong></article><article><span>Total gasto</span><strong className={totalSpent > totalLimit ? 'budget-over' : ''}>{formatCurrency(totalSpent)}</strong></article><article><span>Disponível</span><strong className={totalLimit - totalSpent < 0 ? 'budget-over' : 'budget-good'}>{formatCurrency(totalLimit - totalSpent)}</strong></article></div>
    <SectionCard title={`Limites de ${months[month - 1]} de ${year}`} description="O total gasto é atualizado automaticamente pelas despesas do período selecionado.">
      {status === 'loading' ? <div className="transaction-loading" role="status">Carregando orçamentos…</div> : status === 'error' ? <EmptyState icon={Target} title="Não foi possível carregar os orçamentos" description={error ?? 'Confira o armazenamento e tente novamente.'} /> : selected.length === 0 ? <EmptyState icon={Target} title="Nenhum orçamento neste período" description="Crie um limite para uma categoria de despesa e acompanhe seu consumo mensal." hint="Criar orçamento" /> : <div className="budget-list">{selected.map((item) => <article className={`budget-card status-${item.status}`} key={item.budget.id}>
        <div className="budget-card-head"><span className="budget-category-icon" style={{ color: item.category?.color ?? '#a7d986', backgroundColor: `${item.category?.color ?? '#a7d986'}18`, borderColor: `${item.category?.color ?? '#a7d986'}44` }}><CategoryIcon name={item.category?.icon ?? 'Tag'} /></span><div className="budget-category-title"><strong>{item.category?.name ?? 'Categoria indisponível'}</strong><small>{statusLabel[item.status]}</small></div><div className="budget-card-actions"><button className="icon-button" type="button" aria-label={`Editar orçamento de ${item.category?.name ?? 'categoria'}`} onClick={() => { setOperationError(''); setModal({ kind: 'form', budget: item.budget }) }}><Edit2 size={15} /></button><button className="icon-button danger-icon" type="button" aria-label={`Excluir orçamento de ${item.category?.name ?? 'categoria'}`} onClick={() => { setOperationError(''); setModal({ kind: 'delete', budget: item.budget }) }}><Trash2 size={15} /></button></div></div>
        <div className="budget-amounts"><div><small>Gasto</small><strong>{formatCurrency(item.spent)}</strong></div><div><small>Limite</small><strong>{formatCurrency(item.budget.limitAmount)}</strong></div><div><small>{item.remaining >= 0 ? 'Restante' : 'Acima do limite'}</small><strong className={item.remaining < 0 ? 'budget-over' : ''}>{formatCurrency(Math.abs(item.remaining))}</strong></div><b>{Math.round(item.percentage)}%</b></div>
        <div className="budget-progress-track" role="progressbar" aria-label={`Consumo do orçamento ${item.category?.name ?? ''}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={item.progress}><span style={{ width: `${item.progress}%` }} /></div>
      </article>)}</div>}
    </SectionCard>
    {modal?.kind === 'form' && <div className="transaction-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) close() }}><section className="transaction-dialog" role="dialog" aria-modal="true" aria-labelledby="budget-form-title"><header><div><span className="page-eyebrow">PLANEJAMENTO MENSAL</span><h3 id="budget-form-title">{modal.budget ? 'Editar orçamento' : 'Novo orçamento'}</h3><p>Escolha uma categoria de despesa e defina seu limite.</p></div><button className="icon-button" type="button" aria-label="Fechar formulário" onClick={close}><X size={18} /></button></header><BudgetForm key={modal.budget?.id ?? 'new-budget'} budget={modal.budget} month={month} year={year} error={operationError} busy={busy} onCancel={close} onSave={save} /></section></div>}
    {modal?.kind === 'delete' && <div className="transaction-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) close() }}><section className="transaction-dialog delete-dialog" role="alertdialog" aria-modal="true" aria-labelledby="budget-delete-title"><header><div><span className="page-eyebrow">CONFIRMAR EXCLUSÃO</span><h3 id="budget-delete-title">Excluir orçamento?</h3><p>O limite de {categories.find((category) => category.id === modal.budget.categoryId)?.name ?? 'categoria'} de {months[modal.budget.month - 1]} de {modal.budget.year} será removido. As transações não serão afetadas.</p></div><button className="icon-button" type="button" aria-label="Fechar confirmação" onClick={close}><X size={18} /></button></header>{operationError && <div className="transaction-feedback error" role="alert">{operationError}</div>}<div className="transaction-form-actions"><button className="secondary-action" type="button" onClick={close} disabled={busy}>Cancelar</button><button className="danger-action" type="button" onClick={remove} disabled={busy}>{busy ? 'Excluindo…' : 'Excluir orçamento'}</button></div></section></div>}
  </div>
}
