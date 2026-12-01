import { budgetDraftSchema, budgetSchema } from '../../types/budget'
import type { Budget, BudgetDraft } from '../../types/budget'
import type { StorageRepository } from '../storage/storageRepository'
export const BUDGETS_STORAGE_KEY = 'financeflow:budgets'
export const BUDGETS_STORAGE_VERSION = 1
type Clock = () => Date
type IdFactory = () => string
type Envelope = { version: number; budgets: unknown }
export class BudgetRepositoryError extends Error { constructor(message: string, options?: ErrorOptions) { super(message, options); this.name = 'BudgetRepositoryError' } }
export interface BudgetRepositoryPort {
  getAll(): Budget[]
  getById(id: string): Budget | undefined
  create(draft: BudgetDraft): Budget
  update(id: string, draft: BudgetDraft): Budget
  delete(id: string): void
  reassignCategory(categoryId: string, destinationId: string): Budget[]
  restoreCategoryAssignments(originals: Budget[]): Budget[]
}
function idFactory() { return typeof globalThis.crypto?.randomUUID === 'function' ? globalThis.crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}` }
export class BudgetRepository implements BudgetRepositoryPort {
  private readonly storage: StorageRepository
  private readonly clock: Clock
  private readonly makeId: IdFactory
  constructor(storage: StorageRepository, clock: Clock = () => new Date(), makeId: IdFactory = idFactory) { this.storage = storage; this.clock = clock; this.makeId = makeId }
  getAll(): Budget[] {
    const raw = this.storage.read(BUDGETS_STORAGE_KEY)
    if (raw === null) return []
    let decoded: unknown
    try { decoded = JSON.parse(raw) as unknown } catch (cause) { throw new BudgetRepositoryError('Os dados dos orçamentos estão corrompidos e foram preservados.', { cause }) }
    if (!decoded || typeof decoded !== 'object' || !('version' in decoded) || !('budgets' in decoded)) throw new BudgetRepositoryError('O formato dos orçamentos é inválido. Os dados foram preservados.')
    const envelope = decoded as Envelope
    if (envelope.version !== BUDGETS_STORAGE_VERSION) throw new BudgetRepositoryError(`A versão ${String(envelope.version)} dos orçamentos não é compatível. Os dados foram preservados.`)
    if (!Array.isArray(envelope.budgets)) throw new BudgetRepositoryError('A lista de orçamentos é inválida. Os dados foram preservados.')
    const budgets: Budget[] = []; const ids = new Set<string>(); const periods = new Set<string>()
    for (const [index, value] of envelope.budgets.entries()) {
      const parsed = budgetSchema.safeParse(value)
      if (!parsed.success) throw new BudgetRepositoryError(`O orçamento ${index + 1} contém dados inválidos. Os dados foram preservados.`, { cause: parsed.error })
      const period = `${parsed.data.categoryId}:${parsed.data.year}-${parsed.data.month}`
      if (ids.has(parsed.data.id) || periods.has(period)) throw new BudgetRepositoryError('Há identificadores ou períodos de categoria duplicados nos orçamentos.')
      ids.add(parsed.data.id); periods.add(period); budgets.push(parsed.data)
    }
    return budgets
  }
  getById(id: string) { return this.getAll().find((budget) => budget.id === id) }
  create(input: BudgetDraft): Budget {
    const draft = budgetDraftSchema.parse(input); const budgets = this.getAll(); this.assertUnique(draft, budgets)
    const timestamp = this.clock().toISOString(); const budget = budgetSchema.parse({ ...draft, id: this.makeId(), createdAt: timestamp, updatedAt: timestamp })
    if (budgets.some((item) => item.id === budget.id)) throw new BudgetRepositoryError('Não foi possível gerar um identificador único para o orçamento.')
    this.write([...budgets, budget]); return budget
  }
  update(id: string, input: BudgetDraft): Budget {
    const draft = budgetDraftSchema.parse(input); const budgets = this.getAll(); const current = budgets.find((item) => item.id === id)
    if (!current) throw new BudgetRepositoryError('Orçamento não encontrado.')
    this.assertUnique(draft, budgets, id)
    const updatedAt = new Date(Math.max(this.clock().getTime(), Date.parse(current.updatedAt) + 1)).toISOString()
    const updated = budgetSchema.parse({ ...current, ...draft, updatedAt }); this.write(budgets.map((item) => item.id === id ? updated : item)); return updated
  }
  delete(id: string): void { const budgets = this.getAll(); if (!budgets.some((item) => item.id === id)) throw new BudgetRepositoryError('Orçamento não encontrado.'); this.write(budgets.filter((item) => item.id !== id)) }
  reassignCategory(categoryId: string, destinationId: string): Budget[] {
    const current = this.getAll(); const moving = current.filter((budget) => budget.categoryId === categoryId)
    const movingKeys = new Set(moving.map((budget) => `${budget.year}-${budget.month}`))
    if (current.some((budget) => budget.categoryId === destinationId && movingKeys.has(`${budget.year}-${budget.month}`))) throw new BudgetRepositoryError('A categoria de destino já tem orçamento em um ou mais meses. Resolva os orçamentos duplicados antes de excluir esta categoria.')
    const timestamp = this.clock().toISOString()
    const updated = current.map((budget) => budget.categoryId === categoryId ? budgetSchema.parse({ ...budget, categoryId: destinationId, updatedAt: new Date(Math.max(Date.parse(timestamp), Date.parse(budget.updatedAt) + 1)).toISOString() }) : budget)
    if (moving.length) this.write(updated)
    return updated
  }
  restoreCategoryAssignments(originals: Budget[]): Budget[] {
    const current = this.getAll(); const originalById = new Map(originals.map((budget) => [budget.id, budget])); const timestamp = this.clock().toISOString()
    const updated = current.map((budget) => { const original = originalById.get(budget.id); return original && original.categoryId !== budget.categoryId ? budgetSchema.parse({ ...budget, categoryId: original.categoryId, updatedAt: new Date(Math.max(Date.parse(timestamp), Date.parse(budget.updatedAt) + 1)).toISOString() }) : budget })
    if (updated.some((budget, index) => budget !== current[index])) this.write(updated)
    return updated
  }
  private assertUnique(draft: BudgetDraft, budgets: Budget[], exceptId?: string) { if (budgets.some((item) => item.id !== exceptId && item.categoryId === draft.categoryId && item.month === draft.month && item.year === draft.year)) throw new BudgetRepositoryError('Já existe um orçamento para esta categoria neste mês e ano.') }
  private write(budgets: Budget[]) { this.storage.write(BUDGETS_STORAGE_KEY, JSON.stringify({ version: BUDGETS_STORAGE_VERSION, budgets })) }
}
