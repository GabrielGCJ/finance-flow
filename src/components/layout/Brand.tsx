import { CircleDollarSign } from 'lucide-react'
export function Brand({ compact = false }: { compact?: boolean }) {
  return <span className="brand-lockup" aria-label="FinanceFlow"><span className="brand-symbol"><CircleDollarSign size={20} strokeWidth={2} /></span>{!compact && <span className="brand-name">finance<span>flow</span></span>}</span>
}
