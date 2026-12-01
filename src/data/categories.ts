export type FinanceCategory = { id: string; label: string; type: 'income' | 'expense'; color: string }

export const FINANCE_CATEGORIES: FinanceCategory[] = [
  { id: 'salary', label: 'Salário', type: 'income', color: '#70d6a0' },
  { id: 'freelance', label: 'Freelance', type: 'income', color: '#73b7ea' },
  { id: 'investments', label: 'Investimentos', type: 'income', color: '#b69aea' },
  { id: 'sales', label: 'Vendas', type: 'income', color: '#ebbf70' },
  { id: 'income-other', label: 'Outros', type: 'income', color: '#7dada0' },
  { id: 'food', label: 'Alimentação', type: 'expense', color: '#e9a46e' },
  { id: 'housing', label: 'Moradia', type: 'expense', color: '#8da9ed' },
  { id: 'transport', label: 'Transporte', type: 'expense', color: '#d88ead' },
  { id: 'health', label: 'Saúde', type: 'expense', color: '#74c5bf' },
  { id: 'education', label: 'Educação', type: 'expense', color: '#9b9bea' },
  { id: 'leisure', label: 'Lazer', type: 'expense', color: '#d5a2e2' },
  { id: 'subscriptions', label: 'Assinaturas', type: 'expense', color: '#d9c16e' },
  { id: 'shopping', label: 'Compras', type: 'expense', color: '#df8a78' },
  { id: 'expense-other', label: 'Outros', type: 'expense', color: '#8b9a91' },
]

export function getCategoryLabel(categoryId: string): string {
  return FINANCE_CATEGORIES.find((category) => category.id === categoryId)?.label ?? 'Outra categoria'
}
