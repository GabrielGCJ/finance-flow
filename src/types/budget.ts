import { z } from 'zod'
export const budgetDraftSchema = z.object({
  categoryId: z.string().trim().min(1, 'Selecione uma categoria de despesa.'),
  limitAmount: z.number().int().positive('O limite precisa ser maior que zero e informado em centavos.'),
  month: z.number().int().min(1).max(12),
  year: z.number().int().min(2000).max(9999),
})
export const budgetSchema = budgetDraftSchema.extend({ id: z.string().min(1), createdAt: z.iso.datetime(), updatedAt: z.iso.datetime() })
export type BudgetDraft = z.infer<typeof budgetDraftSchema>
export type Budget = z.infer<typeof budgetSchema>
