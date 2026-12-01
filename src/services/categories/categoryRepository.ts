import { DEFAULT_CATEGORIES } from '../../data/categories'
import { categoryDraftSchema, categorySchema } from '../../types/category'
import type { Category, CategoryDraft, CategoryType } from '../../types/category'
import type { StorageRepository } from '../storage/storageRepository'

export const CATEGORIES_STORAGE_KEY = 'financeflow:categories'
export const CATEGORIES_STORAGE_VERSION = 1
type Clock = () => Date
type IdFactory = () => string
type StoredEnvelope = { version: number; categories: unknown }
export class CategoryRepositoryError extends Error {
  constructor(message: string, options?: ErrorOptions) { super(message, options); this.name = 'CategoryRepositoryError' }
}
export interface CategoryRepositoryPort {
  getAll(): Category[]
  getById(id: string): Category | undefined
  getByType(type: CategoryType): Category[]
  create(input: CategoryDraft): Category
  update(id: string, changes: CategoryDraft): Category
  delete(id: string): void
}
function createId() { return typeof globalThis.crypto?.randomUUID === 'function' ? globalThis.crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}` }
function normalizedName(name: string) { return name.trim().toLocaleLowerCase('pt-BR') }
export class CategoryRepository implements CategoryRepositoryPort {
  private readonly storage: StorageRepository
  private readonly clock: Clock
  private readonly idFactory: IdFactory
  constructor(storage: StorageRepository, clock: Clock = () => new Date(), idFactory: IdFactory = createId) { this.storage = storage; this.clock = clock; this.idFactory = idFactory }
  getAll(): Category[] {
    const raw = this.storage.read(CATEGORIES_STORAGE_KEY)
    if (raw === null) { this.write(DEFAULT_CATEGORIES); return DEFAULT_CATEGORIES.map((category) => ({ ...category })) }
    let decoded: unknown
    try { decoded = JSON.parse(raw) as unknown } catch (cause) { throw new CategoryRepositoryError('Os dados das categorias estão corrompidos e foram preservados.', { cause }) }
    if (!decoded || typeof decoded !== 'object' || !('version' in decoded) || !('categories' in decoded)) throw new CategoryRepositoryError('O formato das categorias é inválido. Os dados foram preservados.')
    const envelope = decoded as StoredEnvelope
    if (envelope.version !== CATEGORIES_STORAGE_VERSION) throw new CategoryRepositoryError(`A versão ${String(envelope.version)} das categorias não é compatível. Os dados foram preservados.`)
    if (!Array.isArray(envelope.categories)) throw new CategoryRepositoryError('A lista de categorias é inválida. Os dados foram preservados.')
    const categories: Category[] = []
    const ids = new Set<string>()
    const names = new Set<string>()
    for (const [index, value] of envelope.categories.entries()) {
      const parsed = categorySchema.safeParse(value)
      if (!parsed.success) throw new CategoryRepositoryError(`A categoria ${index + 1} contém dados inválidos. Os dados foram preservados.`, { cause: parsed.error })
      const key = `${parsed.data.type}:${normalizedName(parsed.data.name)}`
      if (ids.has(parsed.data.id) || names.has(key)) throw new CategoryRepositoryError('Há identificadores ou nomes duplicados nas categorias salvas.')
      ids.add(parsed.data.id); names.add(key); categories.push(parsed.data)
    }
    return categories
  }
  getById(id: string) { return this.getAll().find((category) => category.id === id) }
  getByType(type: CategoryType) { return this.getAll().filter((category) => category.type === type) }
  create(input: CategoryDraft): Category {
    const draft = categoryDraftSchema.parse(input)
    const categories = this.getAll()
    this.assertUniqueName(draft, categories)
    const timestamp = this.clock().toISOString()
    const category = categorySchema.parse({ ...draft, name: draft.name.trim(), id: this.idFactory(), createdAt: timestamp, updatedAt: timestamp, isDefault: false })
    if (categories.some((item) => item.id === category.id)) throw new CategoryRepositoryError('Não foi possível gerar um identificador único para a categoria.')
    this.write([...categories, category])
    return category
  }
  update(id: string, changes: CategoryDraft): Category {
    const draft = categoryDraftSchema.parse(changes)
    const categories = this.getAll()
    const current = categories.find((category) => category.id === id)
    if (!current) throw new CategoryRepositoryError('Categoria não encontrada.')
    this.assertUniqueName(draft, categories, id)
    const updated = categorySchema.parse({ ...current, ...draft, name: draft.name.trim(), updatedAt: this.nextTimestamp(current.updatedAt) })
    this.write(categories.map((category) => category.id === id ? updated : category))
    return updated
  }
  delete(id: string): void {
    const categories = this.getAll()
    if (!categories.some((category) => category.id === id)) throw new CategoryRepositoryError('Categoria não encontrada.')
    this.write(categories.filter((category) => category.id !== id))
  }
  private assertUniqueName(input: CategoryDraft, categories: Category[], exceptId?: string) {
    if (categories.some((category) => category.id !== exceptId && category.type === input.type && normalizedName(category.name) === normalizedName(input.name))) throw new CategoryRepositoryError('Já existe uma categoria com esse nome para este tipo.')
  }
  private nextTimestamp(previous: string) { return new Date(Math.max(this.clock().getTime(), Date.parse(previous) + 1)).toISOString() }
  private write(categories: Category[]) { this.storage.write(CATEGORIES_STORAGE_KEY, JSON.stringify({ version: CATEGORIES_STORAGE_VERSION, categories })) }
}
