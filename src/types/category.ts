import { z } from 'zod'

export const categoryTypeSchema = z.enum(['income', 'expense'])
export const categoryIconSchema = z.enum(['Wallet', 'BriefcaseBusiness', 'TrendingUp', 'ShoppingBag', 'Banknote', 'House', 'CarFront', 'HeartPulse', 'GraduationCap', 'Clapperboard', 'ReceiptText', 'CircleEllipsis', 'Coffee', 'Plane', 'Gift', 'Tag'])
export const categoryDraftSchema = z.object({
  name: z.string().trim().min(1, 'Informe o nome da categoria.').max(40, 'Use no máximo 40 caracteres.'),
  type: categoryTypeSchema,
  color: z.string().regex(/^#[\da-fA-F]{6}$/, 'Escolha uma cor válida.'),
  icon: categoryIconSchema,
})
export const categorySchema = categoryDraftSchema.extend({
  id: z.string().trim().min(1),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  isDefault: z.boolean(),
})
export type CategoryType = z.infer<typeof categoryTypeSchema>
export type CategoryDraft = z.infer<typeof categoryDraftSchema>
export type Category = z.infer<typeof categorySchema>
