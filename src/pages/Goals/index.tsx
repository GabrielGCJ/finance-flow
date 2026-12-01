import { CalendarDays, Target } from 'lucide-react'
import { EmptyState, PageHeader, SectionCard } from '../../components/ui/PageElements'
export function GoalsPage() {
  return <div className="page-container"><PageHeader eyebrow="SEUS PLANOS" title="Metas financeiras" description="Transforme seus objetivos em planos acompanháveis." actionLabel="Criar meta" /><SectionCard title="Metas em andamento" description="Acompanhe prazos e progresso em um só lugar."><EmptyState icon={Target} title="Nenhuma meta criada" description="Quando você definir um objetivo, o progresso aparecerá aqui." /></SectionCard><div className="goal-preview-grid"><div className="goal-preview"><Target size={19} /><strong>Valor desejado</strong><span>Defina quanto pretende alcançar</span></div><div className="goal-preview"><CalendarDays size={19} /><strong>Prazo</strong><span>Escolha uma data para o objetivo</span></div></div></div>
}
