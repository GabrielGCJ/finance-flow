import type { Category, CategoryType } from '../types/category'

export type FinanceCategory = Category
const DEFAULT_TIMESTAMP = '2026-01-01T00:00:00.000Z'
export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'salary', name: 'Salário', type: 'income', color: '#70d6a0', icon: 'BriefcaseBusiness', createdAt: DEFAULT_TIMESTAMP, updatedAt: DEFAULT_TIMESTAMP, isDefault: true },
  { id: 'freelance', name: 'Freelance', type: 'income', color: '#73b7ea', icon: 'Wallet', createdAt: DEFAULT_TIMESTAMP, updatedAt: DEFAULT_TIMESTAMP, isDefault: true },
  { id: 'investments', name: 'Investimentos', type: 'income', color: '#b69aea', icon: 'TrendingUp', createdAt: DEFAULT_TIMESTAMP, updatedAt: DEFAULT_TIMESTAMP, isDefault: true },
  { id: 'sales', name: 'Vendas', type: 'income', color: '#ebbf70', icon: 'ShoppingBag', createdAt: DEFAULT_TIMESTAMP, updatedAt: DEFAULT_TIMESTAMP, isDefault: true },
  { id: 'income-other', name: 'Outros', type: 'income', color: '#7dada0', icon: 'CircleEllipsis', createdAt: DEFAULT_TIMESTAMP, updatedAt: DEFAULT_TIMESTAMP, isDefault: true },
  { id: 'yield-income', name: 'Rendimentos', type: 'income', color: '#9b9bea', icon: 'Banknote', createdAt: DEFAULT_TIMESTAMP, updatedAt: DEFAULT_TIMESTAMP, isDefault: true },
  { id: 'food', name: 'Alimentação', type: 'expense', color: '#e9a46e', icon: 'Coffee', createdAt: DEFAULT_TIMESTAMP, updatedAt: DEFAULT_TIMESTAMP, isDefault: true },
  { id: 'housing', name: 'Moradia', type: 'expense', color: '#8da9ed', icon: 'House', createdAt: DEFAULT_TIMESTAMP, updatedAt: DEFAULT_TIMESTAMP, isDefault: true },
  { id: 'transport', name: 'Transporte', type: 'expense', color: '#d88ead', icon: 'CarFront', createdAt: DEFAULT_TIMESTAMP, updatedAt: DEFAULT_TIMESTAMP, isDefault: true },
  { id: 'health', name: 'Saúde', type: 'expense', color: '#74c5bf', icon: 'HeartPulse', createdAt: DEFAULT_TIMESTAMP, updatedAt: DEFAULT_TIMESTAMP, isDefault: true },
  { id: 'education', name: 'Educação', type: 'expense', color: '#9b9bea', icon: 'GraduationCap', createdAt: DEFAULT_TIMESTAMP, updatedAt: DEFAULT_TIMESTAMP, isDefault: true },
  { id: 'leisure', name: 'Lazer', type: 'expense', color: '#d5a2e2', icon: 'Clapperboard', createdAt: DEFAULT_TIMESTAMP, updatedAt: DEFAULT_TIMESTAMP, isDefault: true },
  { id: 'subscriptions', name: 'Assinaturas', type: 'expense', color: '#d9c16e', icon: 'ReceiptText', createdAt: DEFAULT_TIMESTAMP, updatedAt: DEFAULT_TIMESTAMP, isDefault: true },
  { id: 'shopping', name: 'Compras', type: 'expense', color: '#df8a78', icon: 'ShoppingBag', createdAt: DEFAULT_TIMESTAMP, updatedAt: DEFAULT_TIMESTAMP, isDefault: true },
  { id: 'expense-other', name: 'Outros', type: 'expense', color: '#8b9a91', icon: 'CircleEllipsis', createdAt: DEFAULT_TIMESTAMP, updatedAt: DEFAULT_TIMESTAMP, isDefault: true },
  { id: 'bills', name: 'Contas e serviços', type: 'expense', color: '#d9c16e', icon: 'ReceiptText', createdAt: DEFAULT_TIMESTAMP, updatedAt: DEFAULT_TIMESTAMP, isDefault: true },
]

export function getCategoryLabel(categoryId: string, categories: Category[] = DEFAULT_CATEGORIES): string {
  return categories.find((category) => category.id === categoryId)?.name ?? 'Outra categoria'
}
export function getCategory(categoryId: string, categories: Category[] = DEFAULT_CATEGORIES): Category | undefined {
  return categories.find((category) => category.id === categoryId)
}
export function getCategoriesByType(categories: Category[], type: CategoryType): Category[] {
  return categories.filter((category) => category.type === type)
}
