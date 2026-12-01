import { useMemo, useState } from 'react'
import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight, Edit2, Search, Trash2, X } from 'lucide-react'
import type { Transaction, TransactionDraft, TransactionType } from '../../types/transaction'
import { useTransactions } from '../../hooks/useTransactions'
import { getCategoryLabel } from '../../data/categories'
import { formatCurrency } from '../../utils/currency'
import { dashboardPeriodOptions, formatTransactionDate } from '../../utils/date'
import { sumTransactions } from '../../utils/financialCalculations'
import { EmptyState, PageHeader, SectionCard } from '../ui/PageElements'
import { TransactionForm } from './TransactionForm'
import { getVisibleTransactions } from './transactionView'
import type { TransactionFilters, TransactionSort } from './transactionView'
import { useCategories } from '../../hooks/useCategories'
import { CategoryIcon } from '../categories/CategoryIcon'
type Scope = 'all' | TransactionType
const initialFilters: TransactionFilters = { query: '', type: 'all', categoryId: '', period: 'thisMonth', sort: 'newest' }
const copy = {
  all: { eyebrow: 'MOVIMENTAÇÕES', title: 'Transações', description: 'Acompanhe receitas e despesas em uma única linha do tempo.', action: 'Nova transação', section: 'Todas as movimentações', empty: 'Nenhuma transação por enquanto', icon: ArrowLeftRight },
  income: { eyebrow: 'ENTRADAS', title: 'Receitas', description: 'Organize suas fontes de renda e acompanhe os recebimentos.', action: 'Adicionar receita', section: 'Suas receitas', empty: 'Nenhuma receita registrada', icon: ArrowDownLeft },
  expense: { eyebrow: 'SAÍDAS', title: 'Despesas', description: 'Visualize e organize seus gastos com mais clareza.', action: 'Adicionar despesa', section: 'Suas despesas', empty: 'Nenhuma despesa registrada', icon: ArrowUpRight },
}
function TransactionDialog({ transaction, forcedType, onClose, onSave, busy, error }: { transaction?: Transaction; forcedType?: TransactionType; onClose: () => void; onSave: (draft: TransactionDraft) => void; busy: boolean; error: string }) {
  return <div className="transaction-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><section className="transaction-dialog" role="dialog" aria-modal="true" aria-labelledby="transaction-dialog-title"><header><div><span className="page-eyebrow">{transaction ? 'EDITAR MOVIMENTAÇÃO' : 'NOVA MOVIMENTAÇÃO'}</span><h3 id="transaction-dialog-title">{transaction ? 'Editar transação' : 'Adicionar transação'}</h3><p>Valores guardados em centavos para manter a precisão.</p></div><button className="icon-button" type="button" onClick={onClose} aria-label="Fechar formulário"><X size={18} /></button></header>{error && <div className="transaction-feedback error" role="alert">{error}</div>}<TransactionForm transaction={transaction} forcedType={forcedType} onSave={onSave} onCancel={onClose} busy={busy} /></section></div>
}
function DeleteDialog({ transaction, onCancel, onConfirm, busy, error }: { transaction: Transaction; onCancel: () => void; onConfirm: () => void; busy: boolean; error: string }) {
  return <div className="transaction-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onCancel() }}><section className="transaction-dialog delete-dialog" role="alertdialog" aria-modal="true" aria-labelledby="delete-dialog-title"><header><div><span className="page-eyebrow">CONFIRMAR EXCLUSÃO</span><h3 id="delete-dialog-title">Excluir transação?</h3><p>“{transaction.description}” · {formatCurrency(transaction.amount)}. Essa ação não pode ser desfeita.</p></div><button className="icon-button" type="button" onClick={onCancel} aria-label="Fechar confirmação"><X size={18} /></button></header>{error && <div className="transaction-feedback error" role="alert">{error}</div>}<div className="transaction-form-actions"><button className="secondary-action" type="button" onClick={onCancel} disabled={busy}>Cancelar</button><button className="danger-action" type="button" onClick={onConfirm} disabled={busy}>{busy ? 'Excluindo…' : 'Excluir transação'}</button></div></section></div>
}
export function TransactionsWorkspace({ scope }: { scope: Scope }) {
  const { transactions, status, error, addTransaction, editTransaction, deleteTransaction, dismissError } = useTransactions()
  const { categories } = useCategories()
  const content = copy[scope]
  const [filters, setFilters] = useState<TransactionFilters>({ ...initialFilters, type: scope })
  const [dialog, setDialog] = useState<{ kind: 'form'; transaction?: Transaction } | { kind: 'delete'; transaction: Transaction } | null>(null)
  const [busy, setBusy] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [operationError, setOperationError] = useState('')
  const base = useMemo(() => scope === 'all' ? transactions : transactions.filter((transaction) => transaction.type === scope), [scope, transactions])
  const visible = useMemo(() => getVisibleTransactions(base, filters), [base, filters])
  const periodTransactions = getVisibleTransactions(transactions, { ...filters, query: '', categoryId: '', type: 'all', sort: 'newest' })
  const income = sumTransactions(periodTransactions, 'income')
  const expenses = sumTransactions(periodTransactions, 'expense')
  const filterCategories = categories.filter((category) => (scope === 'all' ? filters.type === 'all' || category.type === filters.type : category.type === scope))
  const closeDialog = () => { if (!busy) setDialog(null) }
  function changeFilter<K extends keyof TransactionFilters>(key: K, value: TransactionFilters[K]) { setFilters((current) => ({ ...current, [key]: value, ...(key === 'type' ? { categoryId: '' } : {}) })) }
  function save(draft: TransactionDraft) {
    if (busy) return
    setBusy(true); dismissError()
    try { if (dialog?.kind === 'form' && dialog.transaction) { editTransaction(dialog.transaction.id, draft); setFeedback('Transação atualizada com sucesso.') } else { addTransaction(draft); setFeedback('Transação cadastrada com sucesso.') }; setDialog(null); setOperationError('') }
    catch (failure) { setOperationError(failure instanceof Error ? failure.message : 'Não foi possível salvar a transação.') }
    finally { setBusy(false) }
  }
  function remove() {
    if (!dialog || dialog.kind !== 'delete' || busy) return
    setBusy(true); dismissError()
    try { deleteTransaction(dialog.transaction.id); setDialog(null); setFeedback('Transação excluída com sucesso.'); setOperationError('') }
    catch (failure) { setOperationError(failure instanceof Error ? failure.message : 'Não foi possível excluir a transação.') }
    finally { setBusy(false) }
  }
  const clearFilters = () => setFilters({ ...initialFilters, type: scope })
  return <div className="page-container transaction-page">
    <PageHeader eyebrow={content.eyebrow} title={content.title} description={content.description} actionLabel={content.action} onAction={() => { setFeedback(''); setOperationError(''); setDialog({ kind: 'form' }) }} />
    {feedback && <div className="transaction-feedback" role="status">{feedback}<button type="button" onClick={() => setFeedback('')} aria-label="Dispensar mensagem"><X size={14} /></button></div>}
    {error && <div className="transaction-feedback error" role="alert">{error}<button type="button" onClick={dismissError} aria-label="Dispensar erro"><X size={14} /></button></div>}
    <div className="transaction-summary-grid"><article className="transaction-summary-card"><span>Receitas no período</span><strong className="income-text">{formatCurrency(income)}</strong></article><article className="transaction-summary-card"><span>Despesas no período</span><strong className="expense-text">{formatCurrency(expenses)}</strong></article><article className="transaction-summary-card"><span>Saldo no período</span><strong className={income - expenses >= 0 ? 'income-text' : 'expense-text'}>{formatCurrency(income - expenses)}</strong></article></div>
    <SectionCard title={content.section} description="Pesquise, filtre e organize seus registros financeiros.">
      <div className="filters-row transaction-filters"><label className="search-filter"><Search size={16} /><input className="filter-control" aria-label="Buscar por descrição" placeholder="Buscar por descrição" value={filters.query} onChange={(event) => changeFilter('query', event.target.value)} /></label>
        {scope === 'all' && <select className="filter-control" aria-label="Tipo" value={filters.type} onChange={(event) => changeFilter('type', event.target.value as Scope)}><option value="all">Todas</option><option value="income">Receitas</option><option value="expense">Despesas</option></select>}
        <select className="filter-control" aria-label="Categoria" value={filters.categoryId} onChange={(event) => changeFilter('categoryId', event.target.value)}><option value="">Todas as categorias</option>{filterCategories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select>
        <select className="filter-control" aria-label="Período" value={filters.period} onChange={(event) => changeFilter('period', event.target.value as TransactionFilters['period'])}><option value="all">Todo período</option>{dashboardPeriodOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select>
        <select className="filter-control" aria-label="Ordenar por" value={filters.sort} onChange={(event) => changeFilter('sort', event.target.value as TransactionSort)}><option value="newest">Data mais recente</option><option value="oldest">Data mais antiga</option><option value="highest">Maior valor</option><option value="lowest">Menor valor</option></select>
      </div>
      {status === 'loading' ? <div className="transaction-loading" role="status">Carregando transações…</div> : status === 'error' ? <EmptyState icon={content.icon} title="Não foi possível carregar as transações" description={error ?? 'Verifique o armazenamento e tente novamente.'} /> : visible.length === 0 ? (base.length === 0 ? <EmptyState icon={content.icon} title={content.empty} description="Comece registrando sua primeira movimentação para acompanhar sua vida financeira." hint={content.action} /> : <div className="transaction-no-results"><EmptyState icon={Search} title="Nenhum resultado encontrado" description="Tente outra busca ou ajuste os filtros aplicados." /><button className="text-action" type="button" onClick={clearFilters}>Limpar filtros</button></div>) : <>
        <div className="transaction-table-wrap"><table className="transaction-table"><thead><tr><th>Descrição</th><th>Categoria</th><th>Data</th><th>Tipo</th><th className="amount-cell">Valor</th><th><span className="sr-only">Ações</span></th></tr></thead><tbody>{visible.map((transaction) => { const category = categories.find((item) => item.id === transaction.categoryId); return <tr key={transaction.id}><td><span className="transaction-description">{transaction.description}</span>{transaction.notes && <small>{transaction.notes}</small>}</td><td><span className="category-chip"><CategoryIcon name={category?.icon ?? 'Tag'} size={13} /><span className="category-color-mark" style={{ background: category?.color ?? '#9ba99f' }} />{category?.name ?? getCategoryLabel(transaction.categoryId, categories)}</span></td><td>{formatTransactionDate(transaction.date)}</td><td><span className={`transaction-type-badge ${transaction.type}`}>{transaction.type === 'income' ? 'Receita' : 'Despesa'}</span></td><td className={`amount-cell ${transaction.type === 'income' ? 'income-text' : 'expense-text'}`}>{transaction.type === 'income' ? '+' : '−'}{formatCurrency(transaction.amount)}</td><td><div className="transaction-row-actions"><button className="icon-button" type="button" aria-label={`Editar ${transaction.description}`} onClick={() => { setFeedback(''); setOperationError(''); setDialog({ kind: 'form', transaction }) }}><Edit2 size={15} /></button><button className="icon-button danger-icon" type="button" aria-label={`Excluir ${transaction.description}`} onClick={() => { setFeedback(''); setOperationError(''); setDialog({ kind: 'delete', transaction }) }}><Trash2 size={15} /></button></div></td></tr> })}</tbody></table></div>
        <div className="transaction-mobile-list">{visible.map((transaction) => { const category = categories.find((item) => item.id === transaction.categoryId); return <article className="transaction-mobile-card" key={transaction.id}><div className="transaction-mobile-top"><div><strong>{transaction.description}</strong><small><CategoryIcon name={category?.icon ?? 'Tag'} size={12} /><span>{category?.name ?? getCategoryLabel(transaction.categoryId, categories)} · {formatTransactionDate(transaction.date)}</span></small></div><strong className={transaction.type === 'income' ? 'income-text' : 'expense-text'}>{transaction.type === 'income' ? '+' : '−'}{formatCurrency(transaction.amount)}</strong></div>{transaction.notes && <p>{transaction.notes}</p>}<div className="transaction-mobile-actions"><span className={`transaction-type-badge ${transaction.type}`}>{transaction.type === 'income' ? 'Receita' : 'Despesa'}</span><div className="transaction-row-actions"><button className="icon-button" type="button" aria-label={`Editar ${transaction.description}`} onClick={() => setDialog({ kind: 'form', transaction })}><Edit2 size={15} /></button><button className="icon-button danger-icon" type="button" aria-label={`Excluir ${transaction.description}`} onClick={() => setDialog({ kind: 'delete', transaction })}><Trash2 size={15} /></button></div></div></article> })}</div>
      </>}
    </SectionCard>
    {dialog?.kind === 'form' && <TransactionDialog key={dialog.transaction?.id ?? `new-${scope}`} transaction={dialog.transaction} forcedType={scope === 'all' ? undefined : scope} onClose={closeDialog} onSave={save} busy={busy} error={operationError} />}
    {dialog?.kind === 'delete' && <DeleteDialog transaction={dialog.transaction} onCancel={closeDialog} onConfirm={remove} busy={busy} error={operationError} />}
  </div>
}
