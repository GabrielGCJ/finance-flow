import { ArrowDownLeft, ArrowUpRight, ArrowUpRight as OpenIcon } from 'lucide-react'
import { Link } from 'react-router'
import type { Transaction } from '../../types/transaction'
import { getCategoryLabel } from '../../data/categories'
import { formatCurrency } from '../../utils/currency'
import { formatTransactionDate } from '../../utils/date'
import { EmptyState } from '../ui/PageElements'

export function RecentTransactions({ transactions }: { transactions: Transaction[] }) {
  if (transactions.length === 0) return <EmptyState icon={ArrowDownLeft} title="Nenhuma transação neste período" description="As movimentações mais recentes aparecerão aqui." />
  return <div className="recent-transactions"><div className="recent-list">{transactions.map((transaction) => {
    const isIncome = transaction.type === 'income'
    const Icon = isIncome ? ArrowDownLeft : ArrowUpRight
    return <article className="recent-row" key={transaction.id}><span className={`recent-type-icon ${isIncome ? 'is-income' : 'is-expense'}`}><Icon size={15} /></span><div className="recent-copy"><strong>{transaction.description}</strong><span>{getCategoryLabel(transaction.categoryId)} · {formatTransactionDate(transaction.date)}</span></div><span className={`recent-amount ${isIncome ? 'is-income' : 'is-expense'}`}>{isIncome ? '+' : '−'}{formatCurrency(transaction.amount)}</span></article>
  })}</div><Link className="recent-all-link" to="/transactions">Ver transações <OpenIcon size={13} /></Link></div>
}
