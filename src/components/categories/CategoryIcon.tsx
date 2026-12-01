import { Tag } from 'lucide-react'
import type { Category } from '../../types/category'
import { CATEGORY_ICONS } from './categoryIcons'
export function CategoryIcon({ name, size = 18, color }: { name: Category['icon']; size?: number; color?: string }) {
  const Icon = CATEGORY_ICONS.find((item) => item.name === name)?.component ?? Tag
  return <Icon size={size} color={color} strokeWidth={1.8} />
}
