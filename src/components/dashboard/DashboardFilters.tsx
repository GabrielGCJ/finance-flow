import { CalendarDays } from 'lucide-react'
import { dashboardPeriodOptions } from '../../utils/date'
import type { DashboardPeriod } from '../../utils/date'

export function DashboardFilters({ period, onChange }: { period: DashboardPeriod; onChange: (period: DashboardPeriod) => void }) {
  return <label className="dashboard-filter"><CalendarDays size={15} /><span>Período</span><select value={period} onChange={(event) => onChange(event.target.value as DashboardPeriod)} aria-label="Filtrar dashboard por período">{dashboardPeriodOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
}
