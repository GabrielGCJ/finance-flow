import { CircleUserRound, Eye, Palette, Settings2, ShieldCheck } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { PageHeader, SectionCard } from '../../components/ui/PageElements'
const groups: { title: string; description: string; icon: LucideIcon; items: string[] }[] = [
  { title: 'Preferências gerais', description: 'Personalize como o FinanceFlow apresenta suas informações.', icon: Settings2, items: ['Moeda e formato de data', 'Idioma da aplicação'] },
  { title: 'Aparência', description: 'Ajuste a experiência visual para o seu uso.', icon: Palette, items: ['Tema claro ou escuro', 'Densidade de exibição'] },
  { title: 'Conta e privacidade', description: 'Gerencie sua identificação e seus dados locais.', icon: CircleUserRound, items: ['Perfil do usuário', 'Armazenamento neste navegador'] },
]
export function SettingsPage() {
  return <div className="page-container"><PageHeader eyebrow="PREFERÊNCIAS" title="Configurações" description="Ajuste a experiência do FinanceFlow às suas preferências." /><div className="settings-grid">{groups.map(({ title, description, icon: Icon, items }) => <SectionCard key={title} title={title} description={description}><div className="settings-list">{items.map((item) => <div className="settings-row" key={item}><span className="settings-row-icon"><Icon size={16} /></span><span>{item}</span><span className="settings-status">Em breve</span></div>)}</div></SectionCard>)}</div><div className="privacy-note"><ShieldCheck size={17} /><span><strong>Persistência local prevista.</strong> O armazenamento será habilitado em uma próxima fase.</span><Eye size={16} /></div></div>
}

