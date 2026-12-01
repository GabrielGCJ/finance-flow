import { Banknote, BriefcaseBusiness, CarFront, CircleEllipsis, Clapperboard, Coffee, Gift, GraduationCap, HeartPulse, House, Plane, ReceiptText, ShoppingBag, Tag, TrendingUp, Wallet } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { Category } from '../../types/category'
export const CATEGORY_ICONS: { name: Category['icon']; label: string; component: LucideIcon }[] = [
  { name: 'Wallet', label: 'Carteira', component: Wallet }, { name: 'BriefcaseBusiness', label: 'Trabalho', component: BriefcaseBusiness },
  { name: 'TrendingUp', label: 'Investimentos', component: TrendingUp }, { name: 'ShoppingBag', label: 'Compras', component: ShoppingBag },
  { name: 'Banknote', label: 'Dinheiro', component: Banknote }, { name: 'House', label: 'Casa', component: House },
  { name: 'CarFront', label: 'Transporte', component: CarFront }, { name: 'HeartPulse', label: 'Saúde', component: HeartPulse },
  { name: 'GraduationCap', label: 'Educação', component: GraduationCap }, { name: 'Clapperboard', label: 'Lazer', component: Clapperboard },
  { name: 'ReceiptText', label: 'Contas', component: ReceiptText }, { name: 'CircleEllipsis', label: 'Outros', component: CircleEllipsis },
  { name: 'Coffee', label: 'Alimentação', component: Coffee }, { name: 'Plane', label: 'Viagem', component: Plane },
  { name: 'Gift', label: 'Presente', component: Gift }, { name: 'Tag', label: 'Etiqueta', component: Tag },
]
