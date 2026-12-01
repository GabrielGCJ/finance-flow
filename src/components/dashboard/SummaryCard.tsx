import type { LucideIcon } from 'lucide-react'

export function SummaryCard({ label, value, caption, icon: Icon, tone = 'neutral' }: { label: string; value: string; caption: string; icon: LucideIcon; tone?: 'neutral' | 'income' | 'expense' | 'savings' }) {
  return <article className={`summary-card tone-${tone}`}><div className="summary-card-heading"><span>{label}</span><span className="summary-icon"><Icon size={17} /></span></div><strong className="summary-value">{value}</strong><span className="summary-caption">{caption}</span></article>
}
