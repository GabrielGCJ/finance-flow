import { ArrowDownLeft, ArrowUpRight, ArrowUpRight as OpenIcon } from 'lucide-react'
import { Link } from 'react-router'
import type { Transaction } from '../../types/transaction'
import { getCategoryLabel } from '../../data/categories'
import { formatCurrency } from '../../utils/currency'
import { formatTransactionDate } from '../../utils/date'
import { EmptyState } from '../ui/PageElements'
import type { Category } from '../../types/category'
import { CategoryIcon } from '../categories/CategoryIcon'

export function RecentTransactions({ transactions, categories }: { transactions: Transaction[]; categories: Category[] }) {
  if (transactions.length === 0) return <EmptyState icon={ArrowDownLeft} title="Nenhuma transação neste período" description="As movimentações mais recentes aparecerão aqui." />
  return <div className="recent-transactions"><div className="recent-list">{transactions.map((transaction) => {
    const isIncome = transaction.type === 'income'
    const Icon = isIncome ? ArrowDownLeft : ArrowUpRight
    const category = categories.find((item) => item.id === transaction.categoryId)
    return <article className="recent-row" key={transaction.id}><span className={`recent-type-icon ${isIncome ? 'is-income' : 'is-expense'}`}><Icon size={15} /></span><div className="recent-copy"><strong>{transaction.description}</strong><span><CategoryIcon name={category?.icon ?? 'Tag'} size={12} color={category?.color} />{getCategoryLabel(transaction.categoryId, categories)} · {formatTransactionDate(transaction.date)}</span></div><span className={`recent-amount ${isIncome ? 'is-income' : 'is-expense'}`}>{isIncome ? '+' : '−'}{formatCurrency(transaction.amount)}</span></article>
  })}</div><Link className="recent-all-link" to="/transactions">Ver transações <OpenIcon size={13} /></Link></div>
}
