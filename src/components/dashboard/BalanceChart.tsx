import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartNoAxesColumnIncreasing } from 'lucide-react'
import { EmptyState } from '../ui/PageElements'
import type { BalancePoint } from '../../utils/financialCalculations'
import { formatCurrency, formatCompactCurrency } from '../../utils/currency'

export function BalanceChart({ data }: { data: BalancePoint[] }) {
  if (data.length === 0) return <EmptyState icon={ChartNoAxesColumnIncreasing} title="Sem dados para este período" description="A evolução do saldo será mostrada quando houver movimentações." />
  return <div className="dashboard-chart" role="img" aria-label="Gráfico de linha com evolução acumulada do saldo">
    <ResponsiveContainer width="100%" height="100%"><LineChart data={data} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>
      <CartesianGrid stroke="rgba(225,239,228,.07)" vertical={false} />
      <XAxis dataKey="label" tick={{ fill: '#89998f', fontSize: 10 }} axisLine={false} tickLine={false} />
      <YAxis tickFormatter={(value: number) => formatCompactCurrency(value)} tick={{ fill: '#78877e', fontSize: 9 }} axisLine={false} tickLine={false} width={56} />
      <Tooltip formatter={(value) => formatCurrency(Number(value ?? 0))} contentStyle={{ background: '#17211c', border: '1px solid #344239', borderRadius: 10, color: '#f4f7f5', fontSize: 11 }} labelStyle={{ color: '#a8b7ad' }} />
      <Line type="monotone" dataKey="balance" name="Saldo acumulado" stroke="#a7f06a" strokeWidth={2.5} dot={{ r: 3, fill: '#a7f06a', stroke: '#142019', strokeWidth: 2 }} activeDot={{ r: 5 }} />
    </LineChart></ResponsiveContainer>
  </div>
}
