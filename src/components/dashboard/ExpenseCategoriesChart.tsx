import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { ChartPie } from 'lucide-react'
import { EmptyState } from '../ui/PageElements'
import type { CategoryExpense } from '../../utils/financialCalculations'
import { formatCurrency } from '../../utils/currency'

export function ExpenseCategoriesChart({ data }: { data: CategoryExpense[] }) {
  if (data.length === 0) return <EmptyState icon={ChartPie} title="Sem despesas neste período" description="A distribuição por categoria será calculada a partir das despesas registradas." />
  return <div className="category-chart-wrap"><div className="category-donut" role="img" aria-label="Gráfico circular das despesas por categoria"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={data} dataKey="amount" nameKey="label" innerRadius="64%" outerRadius="88%" paddingAngle={3} stroke="none">{data.map((entry) => <Cell key={entry.categoryId} fill={entry.color} />)}</Pie><Tooltip formatter={(value) => formatCurrency(Number(value ?? 0))} contentStyle={{ background: '#17211c', border: '1px solid #344239', borderRadius: 10, color: '#f4f7f5', fontSize: 11 }} /></PieChart></ResponsiveContainer></div><ul className="category-legend">{data.slice(0, 6).map((entry) => <li key={entry.categoryId}><span className="category-swatch" style={{ backgroundColor: entry.color }} /><span className="category-legend-label">{entry.label}</span><strong>{Math.round(entry.share * 100)}%</strong><small>{formatCurrency(entry.amount)}</small></li>)}</ul></div>
}
