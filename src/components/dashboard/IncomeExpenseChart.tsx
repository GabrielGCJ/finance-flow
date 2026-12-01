import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { EmptyState } from '../ui/PageElements'
import type { IncomeExpensePoint } from '../../utils/financialCalculations'
import { formatCurrency, formatCompactCurrency } from '../../utils/currency'
import { ChartNoAxesCombined } from 'lucide-react'

export function IncomeExpenseChart({ data }: { data: IncomeExpensePoint[] }) {
  if (!data.some((point) => point.income > 0 || point.expenses > 0)) return <EmptyState icon={ChartNoAxesCombined} title="Sem movimentações neste período" description="Receitas e despesas aparecerão no gráfico quando existirem transações no intervalo." />
  return <div className="dashboard-chart" role="img" aria-label="Gráfico de barras com receitas e despesas por período">
    <ResponsiveContainer width="100%" height="100%"><BarChart data={data} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
      <CartesianGrid stroke="rgba(225,239,228,.07)" vertical={false} />
      <XAxis dataKey="label" tick={{ fill: '#89998f', fontSize: 10 }} axisLine={false} tickLine={false} />
      <YAxis tickFormatter={(value: number) => formatCompactCurrency(value)} tick={{ fill: '#78877e', fontSize: 9 }} axisLine={false} tickLine={false} width={56} />
      <Tooltip formatter={(value) => formatCurrency(Number(value ?? 0))} contentStyle={{ background: '#17211c', border: '1px solid #344239', borderRadius: 10, color: '#f4f7f5', fontSize: 11 }} labelStyle={{ color: '#a8b7ad' }} />
      <Legend iconType="circle" wrapperStyle={{ color: '#b5c2b9', fontSize: 10, paddingTop: 8 }} />
      <Bar dataKey="income" name="Receitas" fill="#71d6a0" radius={[4, 4, 0, 0]} maxBarSize={24} />
      <Bar dataKey="expenses" name="Despesas" fill="#e69773" radius={[4, 4, 0, 0]} maxBarSize={24} />
    </BarChart></ResponsiveContainer>
  </div>
}
