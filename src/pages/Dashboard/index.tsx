import { Activity, ArrowDownLeft, ArrowUpRight, CircleDollarSign, Clock3, Wallet } from 'lucide-react'
import { EmptyState, PageHeader, SectionCard } from '../../components/ui/PageElements'

const indicators = [
  { label: 'Saldo total', icon: Wallet },
  { label: 'Receitas do mês', icon: ArrowDownLeft },
  { label: 'Despesas do mês', icon: ArrowUpRight },
  { label: 'Resultado financeiro', icon: CircleDollarSign },
]

export function DashboardPage() {
  return <div className="page-container">
    <PageHeader eyebrow="SEU RESUMO" title="Visão geral" description="Acompanhe sua vida financeira em um só lugar." />
    <section className="indicator-grid" aria-label="Indicadores financeiros">{indicators.map(({ label, icon: Icon }) => <article className="indicator-card" key={label}><div className="indicator-top"><span>{label}</span><Icon size={17} /></div><span className="indicator-skeleton" aria-hidden="true" /><small>Os dados aparecerão quando você registrar movimentações</small></article>)}</section>
    <div className="dashboard-grid">
      <SectionCard title="Fluxo financeiro" description="Receitas e despesas ao longo do período" className="chart-card"><EmptyState icon={Activity} title="Seu fluxo financeiro aparecerá aqui" description="Quando houver movimentações, você poderá acompanhar a evolução por período." /></SectionCard>
      <SectionCard title="Atividade recente" description="Últimas movimentações registradas" className="activity-card"><EmptyState icon={Clock3} title="Ainda sem movimentações" description="Seu histórico ficará disponível nesta área." /></SectionCard>
      <SectionCard title="Evolução do saldo" description="Acompanhe seu progresso ao longo do tempo" className="balance-card"><div className="chart-placeholder" aria-hidden="true">{Array.from({ length: 12 }, (_, index) => <span key={index} />)}</div><p className="placeholder-caption">Gráfico ilustrativo · dados ainda não disponíveis</p></SectionCard>
      <SectionCard title="Distribuição por categoria" description="Entenda para onde vai seu dinheiro" className="category-card"><EmptyState icon={CircleDollarSign} title="Categorias sem dados" description="A distribuição será calculada a partir das suas despesas." /></SectionCard>
    </div>
  </div>
}
