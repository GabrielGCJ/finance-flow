import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { ArrowUpRight, Plus } from 'lucide-react'

export function PageHeader({ eyebrow, title, description, actionLabel, onAction }: { eyebrow: string; title: string; description: string; actionLabel?: string; onAction?: () => void }) {
  return <div className="page-heading"><div><span className="page-eyebrow">{eyebrow}</span><h2>{title}</h2><p>{description}</p></div>{actionLabel && <button className="primary-action" type="button" onClick={onAction} disabled={!onAction} title={onAction ? undefined : 'Disponível em uma fase futura'}><Plus size={17} />{actionLabel}{!onAction && <span className="coming-soon">Em breve</span>}</button>}</div>
}

export function SectionCard({ title, description, children, className = '' }: { title: string; description?: string; children: ReactNode; className?: string }) {
  return <section className={`section-card ${className}`}><div className="section-card-heading"><div><h3>{title}</h3>{description && <p>{description}</p>}</div></div>{children}</section>
}

export function EmptyState({ icon: Icon, title, description, hint }: { icon: LucideIcon; title: string; description: string; hint?: string }) {
  return <div className="empty-state"><span className="empty-icon"><Icon size={21} strokeWidth={1.7} /></span><h4>{title}</h4><p>{description}</p>{hint && <span className="empty-hint"><ArrowUpRight size={13} />{hint}</span>}</div>
}

export function ComingSoonControl({ label, kind = 'button' }: { label: string; kind?: 'input' | 'select' | 'button' }) {
  if (kind === 'input') return <input className="filter-control" aria-label={label} placeholder={`${label} · em breve`} disabled title="Disponível em uma fase futura" />
  if (kind === 'select') return <select className="filter-control" aria-label={label} disabled defaultValue=""><option value="">{label} · em breve</option></select>
  return <button className="filter-control filter-button" type="button" disabled title="Disponível em uma fase futura">{label}</button>
}
