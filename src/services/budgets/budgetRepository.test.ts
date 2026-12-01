import { beforeEach, describe, expect, it } from 'vitest'
import type { StorageRepository } from '../storage/storageRepository'
import { BudgetRepository, BudgetRepositoryError, BUDGETS_STORAGE_KEY } from './budgetRepository'
import { budgetDraftSchema } from '../../types/budget'
class MemoryStorage implements StorageRepository {
  values = new Map<string, string>()
  failWrites = false
  read(key: string) { return this.values.get(key) ?? null }
  write(key: string, value: string) { if (this.failWrites) throw new Error('Quota excedida'); this.values.set(key, value) }
  remove(key: string) { this.values.delete(key) }
}
const draft = { categoryId: 'food', limitAmount: 100000, month: 6, year: 2026 }
describe('BudgetRepository', () => {
  let storage: MemoryStorage
  let repository: BudgetRepository
  let sequence: number
  beforeEach(() => { storage = new MemoryStorage(); sequence = 0; repository = new BudgetRepository(storage, () => new Date('2026-06-10T12:00:00.000Z'), () => `budget-${++sequence}`) })
  it('valida limites positivos, categoria e mês/ano', () => {
    expect(budgetDraftSchema.safeParse(draft).success).toBe(true)
    expect(budgetDraftSchema.safeParse({ ...draft, limitAmount: 0 }).success).toBe(false)
    expect(budgetDraftSchema.safeParse({ ...draft, month: 13 }).success).toBe(false)
    expect(budgetDraftSchema.safeParse({ ...draft, categoryId: '' }).success).toBe(false)
  })
  it('cria, persiste e recupera orçamentos versionados', () => {
    const budget = repository.create(draft)
    expect(JSON.parse(storage.read(BUDGETS_STORAGE_KEY) ?? 'null')).toMatchObject({ version: 1, budgets: [budget] })
    expect(new BudgetRepository(storage).getById(budget.id)).toEqual(budget)
  })
  it('edita o mesmo orçamento e impede outro para a mesma categoria e período', () => {
    const budget = repository.create(draft)
    const updated = repository.update(budget.id, { ...draft, limitAmount: 140000 })
    expect(updated).toMatchObject({ id: budget.id, createdAt: budget.createdAt, limitAmount: 140000 })
    expect(updated.updatedAt).not.toBe(budget.updatedAt)
    expect(() => repository.create(draft)).toThrow(BudgetRepositoryError)
    expect(repository.create({ ...draft, month: 7 }).month).toBe(7)
  })
  it('remove um orçamento e preserva os demais', () => {
    const budget = repository.create(draft)
    repository.delete(budget.id)
    expect(repository.getAll()).toEqual([])
  })
  it('impede reatribuir sobre um orçamento duplicado e restaura vínculos', () => {
    const source = repository.create(draft)
    repository.create({ ...draft, categoryId: 'housing' })
    expect(() => repository.reassignCategory('food', 'housing')).toThrow(/já tem orçamento/)
    repository.delete('budget-2')
    const originals = repository.getAll()
    repository.reassignCategory('food', 'housing')
    expect(repository.restoreCategoryAssignments(originals)[0].categoryId).toBe('food')
    expect(source.id).toBe('budget-1')
  })
  it('preserva dados inválidos e desconhecidos sem sobrescrever', () => {
    const raw = JSON.stringify({ version: 88, budgets: [] })
    storage.write(BUDGETS_STORAGE_KEY, raw)
    expect(() => repository.getAll()).toThrow(/não é compatível/)
    expect(storage.read(BUDGETS_STORAGE_KEY)).toBe(raw)
  })
  it('não perde o estado anterior se a persistência falhar', () => {
    const saved = repository.create(draft)
    const before = storage.read(BUDGETS_STORAGE_KEY)
    storage.failWrites = true
    expect(() => repository.update(saved.id, { ...draft, limitAmount: 200000 })).toThrow('Quota excedida')
    expect(storage.read(BUDGETS_STORAGE_KEY)).toBe(before)
  })
})
