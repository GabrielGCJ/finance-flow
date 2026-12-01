import { beforeEach, describe, expect, it } from 'vitest'
import type { StorageRepository } from '../storage/storageRepository'
import { TransactionRepository, TransactionRepositoryError, TRANSACTIONS_STORAGE_KEY, TRANSACTIONS_STORAGE_VERSION } from './transactionRepository'

class MemoryStorage implements StorageRepository {
  values = new Map<string, string>()
  failWrites = false
  read(key: string) { return this.values.get(key) ?? null }
  write(key: string, value: string) { if (this.failWrites) throw new Error('Quota excedida'); this.values.set(key, value) }
  remove(key: string) { this.values.delete(key) }
}

const draft = { description: 'Salário', amount: 450000, type: 'income' as const, categoryId: 'salary', date: '2026-11-05', notes: 'Pagamento mensal' }

describe('TransactionRepository', () => {
  let storage: MemoryStorage
  let repository: TransactionRepository
  let idCounter: number
  beforeEach(() => {
    storage = new MemoryStorage()
    idCounter = 0
    repository = new TransactionRepository(storage, () => new Date('2026-11-15T12:00:00.000Z'), () => `transaction-${++idCounter}`)
  })

  it('inicia vazio quando ainda não há dados armazenados', () => {
    expect(repository.getAll()).toEqual([])
  })

  it('cria transações em centavos e persiste um envelope versionado', () => {
    const transaction = repository.create(draft)
    const stored = JSON.parse(storage.read(TRANSACTIONS_STORAGE_KEY) ?? 'null') as { version: number; transactions: unknown[] }
    expect(transaction).toMatchObject({ id: 'transaction-1', amount: 450000, type: 'income', date: '2026-11-05' })
    expect(transaction.createdAt).toBe(transaction.updatedAt)
    expect(stored).toEqual({ version: TRANSACTIONS_STORAGE_VERSION, transactions: [transaction] })
  })

  it('edita uma transação sem trocar id ou createdAt e atualiza updatedAt', () => {
    const original = repository.create(draft)
    const updated = repository.update(original.id, { description: 'Salário atualizado', amount: 480000 })
    expect(updated).toMatchObject({ id: original.id, createdAt: original.createdAt, description: 'Salário atualizado', amount: 480000 })
    expect(updated.updatedAt).toBe('2026-11-15T12:00:00.001Z')
    expect(repository.getAll()).toHaveLength(1)
  })

  it('exclui registros e informa quando o id não existe', () => {
    const transaction = repository.create(draft)
    repository.delete(transaction.id)
    expect(repository.getAll()).toEqual([])
    expect(() => repository.delete(transaction.id)).toThrow(TransactionRepositoryError)
  })

  it('reatribui categorias em lote sem alterar os ids das transações', () => {
    const first = repository.create(draft)
    const second = repository.create({ ...draft, description: 'Outro recebimento' })
    const reassigned = repository.reassignCategory('salary', 'freelance', 'income')
    expect(reassigned.map((item) => item.id)).toEqual([first.id, second.id])
    expect(reassigned.every((item) => item.categoryId === 'freelance')).toBe(true)
    expect(repository.getAll().every((item) => item.id === first.id || item.id === second.id)).toBe(true)
  })

  it('rejeita reatribuição incompatível com o tipo das transações', () => {
    repository.create(draft)
    expect(() => repository.reassignCategory('salary', 'food', 'expense')).toThrow(/incompatíveis/)
    expect(repository.getAll()[0].categoryId).toBe('salary')
  })

  it('restaura os vínculos originais se a exclusão da categoria falhar', () => {
    const original = repository.create(draft)
    const snapshots = [original]
    repository.reassignCategory('salary', 'freelance', 'income')
    const restored = repository.restoreCategoryAssignments(snapshots)
    expect(restored[0]).toMatchObject({ id: original.id, categoryId: 'salary', description: original.description })
    expect(restored[0].updatedAt).not.toBe(original.updatedAt)
  })

  it('recupera os registros após criar uma nova instância do repository', () => {
    const created = repository.create(draft)
    const nextSession = new TransactionRepository(storage)
    expect(nextSession.getById(created.id)).toEqual(created)
  })

  it('limpa somente a chave das transações', () => {
    repository.create(draft)
    storage.write('financeflow:other', 'preservar')
    repository.clear()
    expect(repository.getAll()).toEqual([])
    expect(storage.read('financeflow:other')).toBe('preservar')
  })

  it('preserva conteúdo quando o JSON está corrompido', () => {
    storage.write(TRANSACTIONS_STORAGE_KEY, '{inválido')
    expect(() => repository.getAll()).toThrow(TransactionRepositoryError)
    expect(storage.read(TRANSACTIONS_STORAGE_KEY)).toBe('{inválido')
  })

  it('rejeita transações inválidas sem sobrescrever o armazenamento', () => {
    const corrupted = JSON.stringify({ version: 1, transactions: [{ ...draft, id: 'bad', amount: 1.25, createdAt: 'não é data', updatedAt: 'não é data' }] })
    storage.write(TRANSACTIONS_STORAGE_KEY, corrupted)
    expect(() => repository.getAll()).toThrow(/dados inválidos/)
    expect(storage.read(TRANSACTIONS_STORAGE_KEY)).toBe(corrupted)
  })

  it('não sobrescreve versões futuras desconhecidas', () => {
    const future = JSON.stringify({ version: 99, transactions: [] })
    storage.write(TRANSACTIONS_STORAGE_KEY, future)
    expect(() => repository.getAll()).toThrow(/não é compatível/)
    expect(storage.read(TRANSACTIONS_STORAGE_KEY)).toBe(future)
  })

  it('migra uma lista válida antiga para o formato versionado', () => {
    const legacy = { ...draft, id: 'old-1', createdAt: '2026-11-01T00:00:00.000Z', updatedAt: '2026-11-01T00:00:00.000Z' }
    storage.write(TRANSACTIONS_STORAGE_KEY, JSON.stringify([legacy]))
    expect(repository.getAll()).toEqual([legacy])
    expect(JSON.parse(storage.read(TRANSACTIONS_STORAGE_KEY) ?? 'null')).toEqual({ version: 1, transactions: [legacy] })
  })

  it('não perde dados atuais se uma gravação falhar', () => {
    const created = repository.create(draft)
    const before = storage.read(TRANSACTIONS_STORAGE_KEY)
    storage.failWrites = true
    expect(() => repository.update(created.id, { amount: 999 })).toThrow('Quota excedida')
    expect(storage.read(TRANSACTIONS_STORAGE_KEY)).toBe(before)
  })

  it('rejeita identificadores duplicados dentro dos dados recuperados', () => {
    const duplicate = { ...draft, id: 'same', createdAt: '2026-11-01T00:00:00.000Z', updatedAt: '2026-11-01T00:00:00.000Z' }
    const raw = JSON.stringify({ version: 1, transactions: [duplicate, duplicate] })
    storage.write(TRANSACTIONS_STORAGE_KEY, raw)
    expect(() => repository.getAll()).toThrow(/identificador.*duplicado/)
    expect(storage.read(TRANSACTIONS_STORAGE_KEY)).toBe(raw)
  })
  it('valida inteiros positivos em centavos', () => {
    expect(() => repository.create({ ...draft, amount: 1.5 })).toThrow()
    expect(() => repository.create({ ...draft, amount: 0 })).toThrow()
  })
})

