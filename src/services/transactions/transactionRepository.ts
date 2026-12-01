import { transactionDraftSchema, transactionSchema } from '../../types/transaction'
import type { Transaction, TransactionChanges, TransactionDraft } from '../../types/transaction'
import type { StorageRepository } from '../storage/storageRepository'

export const TRANSACTIONS_STORAGE_KEY = 'financeflow:transactions'
export const TRANSACTIONS_STORAGE_VERSION = 1

type RepositoryErrorCode = 'corrupt' | 'unsupported-version' | 'not-found' | 'duplicate-id'
export class TransactionRepositoryError extends Error {
  readonly code: RepositoryErrorCode
  constructor(code: RepositoryErrorCode, message: string, options?: ErrorOptions) {
    super(message, options)
    this.code = code
    this.name = 'TransactionRepositoryError'
  }
}

export interface TransactionRepositoryPort {
  getAll(): Transaction[]
  getById(id: string): Transaction | undefined
  create(input: TransactionDraft): Transaction
  update(id: string, changes: TransactionChanges): Transaction
  delete(id: string): void
  reassignCategory(categoryId: string, destinationId: string, type: 'income' | 'expense'): Transaction[]
  restoreCategoryAssignments(originals: Transaction[]): Transaction[]
  clear(): void
}

type StoredEnvelope = { version: number; transactions: unknown }
type Clock = () => Date

type IdFactory = () => string
function createUniqueId(): string {
  if (typeof globalThis.crypto?.randomUUID === 'function') return globalThis.crypto.randomUUID()
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`
}

export class TransactionRepository implements TransactionRepositoryPort {
  private readonly storage: StorageRepository
  private readonly clock: Clock
  private readonly idFactory: IdFactory

  constructor(storage: StorageRepository, clock: Clock = () => new Date(), idFactory: IdFactory = createUniqueId) {
    this.storage = storage
    this.clock = clock
    this.idFactory = idFactory
  }

  getAll(): Transaction[] {
    const raw = this.storage.read(TRANSACTIONS_STORAGE_KEY)
    if (raw === null) return []

    let decoded: unknown
    try {
      decoded = JSON.parse(raw) as unknown
    } catch (cause) {
      throw new TransactionRepositoryError('corrupt', 'Os dados de transações estão corrompidos. Eles foram preservados para evitar perda de informações.', { cause })
    }

    if (Array.isArray(decoded)) {
      const migrated = this.validateTransactions(decoded)
      this.write(migrated)
      return migrated
    }
    if (typeof decoded !== 'object' || decoded === null || !('version' in decoded) || !('transactions' in decoded)) {
      throw new TransactionRepositoryError('corrupt', 'O formato dos dados de transações é inválido. Os dados foram preservados.')
    }

    const envelope = decoded as StoredEnvelope
    if (envelope.version !== TRANSACTIONS_STORAGE_VERSION) {
      throw new TransactionRepositoryError('unsupported-version', `A versão ${String(envelope.version)} dos dados não é compatível. Os dados foram preservados.`)
    }
    return this.validateTransactions(envelope.transactions)
  }

  getById(id: string): Transaction | undefined {
    return this.getAll().find((transaction) => transaction.id === id)
  }

  create(input: TransactionDraft): Transaction {
    const draft = transactionDraftSchema.parse(input)
    const current = this.getAll()
    const id = this.idFactory()
    if (current.some((transaction) => transaction.id === id)) {
      throw new TransactionRepositoryError('duplicate-id', 'Não foi possível gerar um identificador único para a transação.')
    }
    const timestamp = this.clock().toISOString()
    const transaction = transactionSchema.parse({ ...draft, id, createdAt: timestamp, updatedAt: timestamp })
    this.write([...current, transaction])
    return transaction
  }

  update(id: string, changes: TransactionChanges): Transaction {
    const current = this.getAll()
    const index = current.findIndex((transaction) => transaction.id === id)
    if (index < 0) throw new TransactionRepositoryError('not-found', 'Transação não encontrada.')
    const validatedChanges = transactionDraftSchema.partial().parse(changes)
    const previousUpdatedAt = Date.parse(current[index].updatedAt)
    const requestedUpdatedAt = this.clock().getTime()
    const updatedAt = new Date(Math.max(requestedUpdatedAt, previousUpdatedAt + 1)).toISOString()
    const updated = transactionSchema.parse({ ...current[index], ...validatedChanges, updatedAt })
    const next = current.map((transaction) => transaction.id === id ? updated : transaction)
    this.write(next)
    return updated
  }

  delete(id: string): void {
    const current = this.getAll()
    if (!current.some((transaction) => transaction.id === id)) throw new TransactionRepositoryError('not-found', 'Transação não encontrada.')
    this.write(current.filter((transaction) => transaction.id !== id))
  }

  reassignCategory(categoryId: string, destinationId: string, type: 'income' | 'expense'): Transaction[] {
    const current = this.getAll()
    const affected = current.filter((transaction) => transaction.categoryId === categoryId)
    if (affected.some((transaction) => transaction.type !== type)) throw new Error('Há transações incompatíveis com o tipo da categoria.')
    const timestamp = this.clock().toISOString()
    const updated = current.map((transaction) => transaction.categoryId === categoryId
      ? transactionSchema.parse({ ...transaction, categoryId: destinationId, updatedAt: new Date(Math.max(Date.parse(timestamp), Date.parse(transaction.updatedAt) + 1)).toISOString() })
      : transaction)
    if (affected.length) this.write(updated)
    return updated
  }

  restoreCategoryAssignments(originals: Transaction[]): Transaction[] {
    const current = this.getAll()
    const originalsById = new Map(originals.map((transaction) => [transaction.id, transaction]))
    const timestamp = this.clock().toISOString()
    const updated = current.map((transaction) => {
      const original = originalsById.get(transaction.id)
      if (!original || transaction.categoryId === original.categoryId) return transaction
      return transactionSchema.parse({ ...transaction, categoryId: original.categoryId, updatedAt: new Date(Math.max(Date.parse(timestamp), Date.parse(transaction.updatedAt) + 1)).toISOString() })
    })
    if (updated.some((transaction, index) => transaction !== current[index])) this.write(updated)
    return updated
  }

  clear(): void {
    this.storage.remove(TRANSACTIONS_STORAGE_KEY)
  }

  private validateTransactions(value: unknown): Transaction[] {
    if (!Array.isArray(value)) throw new TransactionRepositoryError('corrupt', 'A lista de transações salva é inválida. Os dados foram preservados.')
    const transactions: Transaction[] = []
    const ids = new Set<string>()
    for (const [index, item] of value.entries()) {
      const result = transactionSchema.safeParse(item)
      if (!result.success) {
        throw new TransactionRepositoryError('corrupt', `A transação ${index + 1} possui dados inválidos. O armazenamento original foi preservado.`, { cause: result.error })
      }
      if (ids.has(result.data.id)) throw new TransactionRepositoryError('duplicate-id', 'Há identificadores duplicados nas transações salvas. Os dados foram preservados.')
      ids.add(result.data.id)
      transactions.push(result.data)
    }
    return transactions
  }

  private write(transactions: Transaction[]): void {
    const envelope = { version: TRANSACTIONS_STORAGE_VERSION, transactions }
    this.storage.write(TRANSACTIONS_STORAGE_KEY, JSON.stringify(envelope))
  }
}



