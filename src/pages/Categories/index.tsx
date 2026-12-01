import { useMemo, useState } from 'react'
import { Edit2, Tags, Trash2, X } from 'lucide-react'
import { CategoryForm } from '../../components/categories/CategoryForm'
import { CategoryIcon } from '../../components/categories/CategoryIcon'
import { EmptyState, PageHeader, SectionCard } from '../../components/ui/PageElements'
import { useCategories } from '../../hooks/useCategories'
import { useTransactions } from '../../hooks/useTransactions'
import { useBudgets } from '../../hooks/useBudgets'
import type { Category, CategoryDraft, CategoryType } from '../../types/category'
import type { Transaction } from '../../types/transaction'
import type { Budget } from '../../types/budget'
type Modal = { kind: 'form'; category?: Category } | { kind: 'delete'; category: Category } | null
export function CategoriesPage() {
  const { categories, status, error, createCategory, updateCategory, deleteCategory, dismissCategoryError } = useCategories()
  const { transactions, reassignTransactionsCategory, restoreTransactionCategories } = useTransactions()
  const { budgets, reassignBudgetCategory, restoreBudgetCategories } = useBudgets()
  const [activeType, setActiveType] = useState<CategoryType>('expense')
  const [modal, setModal] = useState<Modal>(null)
  const [destinationId, setDestinationId] = useState('')
  const [operationError, setOperationError] = useState('')
  const [feedback, setFeedback] = useState('')
  const [busy, setBusy] = useState(false)
  const visible = useMemo(() => categories.filter((item) => item.type === activeType).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')), [categories, activeType])
  const sourceId = modal?.kind === 'delete' ? modal.category.id : ''
  const affectedTransactions = transactions.filter((item) => item.categoryId === sourceId)
  const affectedBudgets = budgets.filter((item) => item.categoryId === sourceId)
  const destinations = modal?.kind === 'delete' ? categories.filter((item) => item.type === modal.category.type && item.id !== modal.category.id) : []
  const close = () => { if (!busy) setModal(null) }
  function openDelete(category: Category) { setOperationError(''); setDestinationId(categories.find((item) => item.type === category.type && item.id !== category.id)?.id ?? ''); setModal({ kind: 'delete', category }) }
  function save(draft: CategoryDraft) {
    if (busy) return
    if (modal?.kind === 'form' && modal.category && modal.category.type !== draft.type && (transactions.some((item) => item.categoryId === modal.category?.id) || budgets.some((item) => item.categoryId === modal.category?.id))) { setOperationError('Esta categoria possui movimentações ou orçamentos vinculados. Reatribua ou remova esses registros antes de mudar o tipo.'); return }
    setBusy(true); setOperationError(''); dismissCategoryError()
    try { if (modal?.kind === 'form' && modal.category) { updateCategory(modal.category.id, draft); setFeedback('Categoria atualizada com sucesso.') } else { createCategory(draft); setFeedback('Categoria criada com sucesso.') }; setModal(null) }
    catch (failure) { setOperationError(failure instanceof Error ? failure.message : 'Não foi possível salvar a categoria.') }
    finally { setBusy(false) }
  }
  function remove() {
    if (modal?.kind !== 'delete' || busy) return
    const category = modal.category
    if (categories.filter((item) => item.type === category.type).length <= 1) { setOperationError('Mantenha ao menos uma categoria para cada tipo de movimentação.'); return }
    if ((affectedTransactions.length || affectedBudgets.length) && !destinations.some((item) => item.id === destinationId)) { setOperationError('Escolha uma categoria de destino compatível.'); return }
    setBusy(true); setOperationError(''); dismissCategoryError()
    let transactionSnapshots: Transaction[] = []; let budgetSnapshots: Budget[] = []
    try {
      if (affectedTransactions.length) transactionSnapshots = reassignTransactionsCategory(category.id, destinationId, category.type)
      if (affectedBudgets.length) budgetSnapshots = reassignBudgetCategory(category.id, destinationId)
      deleteCategory(category.id)
      setModal(null); setFeedback(`Vínculos preservados: ${affectedTransactions.length} transações e ${affectedBudgets.length} orçamentos reatribuídos.`)
    } catch (failure) {
      let message = failure instanceof Error ? failure.message : 'Não foi possível concluir a exclusão.'
      if (budgetSnapshots.length) { try { restoreBudgetCategories(budgetSnapshots) } catch { message += ' Não foi possível restaurar os vínculos de orçamento.' } }
      if (transactionSnapshots.length) { try { restoreTransactionCategories(transactionSnapshots) } catch { message += ' Não foi possível restaurar os vínculos de transação.' } }
      setOperationError(message)
    } finally { setBusy(false) }
  }
  return <div className="page-container category-page">
    <PageHeader eyebrow="ORGANIZAÇÃO" title="Categorias" description="Personalize como suas receitas e despesas são organizadas." actionLabel="Nova categoria" onAction={() => { setFeedback(''); setOperationError(''); setModal({ kind: 'form' }) }} />
    {feedback && <div className="transaction-feedback" role="status">{feedback}<button type="button" aria-label="Dispensar mensagem" onClick={() => setFeedback('')}><X size={14} /></button></div>}
    {error && <div className="transaction-feedback error" role="alert">{error}<button type="button" aria-label="Dispensar erro" onClick={dismissCategoryError}><X size={14} /></button></div>}
    <div className="category-tabs" role="tablist" aria-label="Tipo de categoria">{([{ type: 'expense', label: 'Despesas' }, { type: 'income', label: 'Receitas' }] as const).map(({ type, label }) => <button type="button" key={type} role="tab" aria-selected={activeType === type} className={activeType === type ? 'active' : ''} onClick={() => setActiveType(type)}>{label}<span>{categories.filter((item) => item.type === type).length}</span></button>)}</div>
    <SectionCard title={`Categorias de ${activeType === 'income' ? 'receitas' : 'despesas'}`} description="As categorias são compartilhadas com suas movimentações e seus orçamentos.">
      {status === 'loading' ? <div className="transaction-loading" role="status">Carregando categorias…</div> : status === 'error' ? <EmptyState icon={Tags} title="Não foi possível carregar as categorias" description={error ?? 'Confira o armazenamento e tente novamente.'} /> : visible.length === 0 ? <EmptyState icon={Tags} title="Nenhuma categoria deste tipo" description="Crie uma categoria para começar a organizar suas movimentações." /> : <div className="category-list">{visible.map((category) => { const transactionCount = transactions.filter((item) => item.categoryId === category.id).length; const budgetCount = budgets.filter((item) => item.categoryId === category.id).length; return <article className="category-row" key={category.id}><span className="category-row-icon" style={{ color: category.color, backgroundColor: `${category.color}17`, borderColor: `${category.color}45` }}><CategoryIcon name={category.icon} /></span><div className="category-row-copy"><strong>{category.name}</strong><small>{transactionCount} {transactionCount === 1 ? 'transação' : 'transações'} · {budgetCount} {budgetCount === 1 ? 'orçamento' : 'orçamentos'}{category.isDefault && <span className="default-category-badge">Padrão</span>}</small></div><span className="category-type-caption">{category.type === 'income' ? 'Receita' : 'Despesa'}</span><div className="category-row-actions"><button className="icon-button" type="button" aria-label={`Editar categoria ${category.name}`} onClick={() => { setOperationError(''); setModal({ kind: 'form', category }) }}><Edit2 size={15} /></button><button className="icon-button danger-icon" type="button" aria-label={`Excluir categoria ${category.name}`} onClick={() => openDelete(category)}><Trash2 size={15} /></button></div></article> })}</div>}
    </SectionCard>
    {modal?.kind === 'form' && <div className="transaction-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) close() }}><section className="transaction-dialog" role="dialog" aria-modal="true" aria-labelledby="category-dialog-title"><header><div><span className="page-eyebrow">PERSONALIZAÇÃO</span><h3 id="category-dialog-title">{modal.category ? 'Editar categoria' : 'Nova categoria'}</h3><p>Escolha nome, tipo, cor e ícone.</p></div><button className="icon-button" type="button" aria-label="Fechar" onClick={close}><X size={18} /></button></header><CategoryForm key={modal.category?.id ?? `new-${activeType}`} category={modal.category} initialType={activeType} onSave={save} onCancel={close} busy={busy} error={operationError} /></section></div>}
    {modal?.kind === 'delete' && <div className="transaction-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) close() }}><section className="transaction-dialog delete-dialog" role="alertdialog" aria-modal="true" aria-labelledby="category-delete-title"><header><div><span className="page-eyebrow">EXCLUSÃO SEGURA</span><h3 id="category-delete-title">Excluir “{modal.category.name}”?</h3><p>{affectedTransactions.length} {affectedTransactions.length === 1 ? 'transação' : 'transações'} e {affectedBudgets.length} {affectedBudgets.length === 1 ? 'orçamento' : 'orçamentos'} estão vinculados. Os registros serão preservados ao reatribuir para uma categoria compatível.</p></div><button className="icon-button" type="button" aria-label="Fechar" onClick={close}><X size={18} /></button></header>{(affectedTransactions.length || affectedBudgets.length) > 0 && <label className="transaction-field">Reatribuir para<select value={destinationId} onChange={(event) => setDestinationId(event.target.value)}><option value="">Selecione uma categoria compatível</option>{destinations.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>}{operationError && <div className="transaction-feedback error" role="alert">{operationError}</div>}<div className="transaction-form-actions"><button className="secondary-action" type="button" onClick={close} disabled={busy}>Cancelar</button><button className="danger-action" type="button" onClick={remove} disabled={busy || ((affectedTransactions.length || affectedBudgets.length) > 0 && destinations.length === 0)}>{busy ? 'Excluindo…' : 'Confirmar exclusão'}</button></div></section></div>}
  </div>
}

