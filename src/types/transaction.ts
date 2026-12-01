import { z } from 'zod'

export const transactionTypeSchema = z.enum(['income', 'expense'])
export const transactionDraftSchema = z.object({
  description: z.string().trim().min(1, 'Informe uma descrição.'),
  amount: z.number().int().positive('O valor deve ser informado em centavos inteiros.'),
  type: transactionTypeSchema,
  categoryId: z.string().trim().min(1, 'Selecione uma categoria.'),
  date: z.iso.date('Informe uma data válida no formato AAAA-MM-DD.'),
  notes: z.string().trim().optional(),
})
export const transactionSchema = transactionDraftSchema.extend({
  id: z.string().min(1),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
})

export type TransactionType = z.infer<typeof transactionTypeSchema>
export type TransactionDraft = z.infer<typeof transactionDraftSchema>
export type Transaction = z.infer<typeof transactionSchema>
export type TransactionChanges = Partial<TransactionDraft>
