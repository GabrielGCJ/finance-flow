import { beforeEach, describe, expect, it } from 'vitest'
import type { StorageRepository } from '../storage/storageRepository'
import { CategoryRepository, CategoryRepositoryError, CATEGORIES_STORAGE_KEY } from './categoryRepository'

class MemoryStorage implements StorageRepository {
  values = new Map<string, string>()
  failWrites = false
  read(key: string) { return this.values.get(key) ?? null }
  write(key: string, value: string) { if (this.failWrites) throw new Error('Quota excedida'); this.values.set(key, value) }
  remove(key: string) { this.values.delete(key) }
}
describe('CategoryRepository', () => {
  let storage: MemoryStorage
  let repository: CategoryRepository
  let sequence: number
  beforeEach(() => { storage = new MemoryStorage(); sequence = 0; repository = new CategoryRepository(storage, () => new Date('2026-11-15T12:00:00.000Z'), () => `custom-${++sequence}`) })
  it('carrega e persiste as categorias padrão na primeira leitura', () => {
    const categories = repository.getAll()
    expect(categories.find((category) => category.id === 'food')).toMatchObject({ name: 'Alimentação', type: 'expense', isDefault: true })
    expect(JSON.parse(storage.read(CATEGORIES_STORAGE_KEY) ?? 'null').categories).toHaveLength(categories.length)
  })
  it('cria categoria customizada e recupera após nova instância', () => {
    const created = repository.create({ name: '  Pets  ', type: 'expense', color: '#aabbcc', icon: 'HeartPulse' })
    expect(created).toMatchObject({ id: 'custom-1', name: 'Pets', isDefault: false })
    expect(new CategoryRepository(storage).getById(created.id)).toEqual(created)
  })
  it('edita sem trocar identificador e atualiza updatedAt', () => {
    const created = repository.create({ name: 'Pets', type: 'expense', color: '#aabbcc', icon: 'HeartPulse' })
    const updated = repository.update(created.id, { name: 'Veterinário', type: 'expense', color: '#ccbbaa', icon: 'Tag' })
    expect(updated).toMatchObject({ id: created.id, createdAt: created.createdAt, name: 'Veterinário', color: '#ccbbaa' })
    expect(updated.updatedAt).toBe('2026-11-15T12:00:00.001Z')
  })
  it('impede nomes duplicados no mesmo tipo e aceita nomes iguais entre tipos', () => {
    repository.create({ name: 'Pets', type: 'expense', color: '#aabbcc', icon: 'HeartPulse' })
    expect(() => repository.create({ name: ' pets ', type: 'expense', color: '#ccbbaa', icon: 'Tag' })).toThrow(CategoryRepositoryError)
    expect(repository.create({ name: 'Pets', type: 'income', color: '#ccbbaa', icon: 'Gift' }).type).toBe('income')
  })
  it('lista por tipo e exclui uma categoria sem afetar as demais', () => {
    const created = repository.create({ name: 'Pets', type: 'expense', color: '#aabbcc', icon: 'HeartPulse' })
    expect(repository.getByType('expense').every((category) => category.type === 'expense')).toBe(true)
    repository.delete(created.id)
    expect(repository.getById(created.id)).toBeUndefined()
  })
  it('preserva dados quando a gravação falha', () => {
    const before = repository.getAll()
    storage.failWrites = true
    expect(() => repository.create({ name: 'Pets', type: 'expense', color: '#aabbcc', icon: 'HeartPulse' })).toThrow('Quota excedida')
    storage.failWrites = false
    expect(repository.getAll()).toEqual(before)
  })
  it('preserva conteúdo corrompido em vez de sobrescrevê-lo', () => {
    storage.write(CATEGORIES_STORAGE_KEY, '{broken')
    expect(() => repository.getAll()).toThrow(CategoryRepositoryError)
    expect(storage.read(CATEGORIES_STORAGE_KEY)).toBe('{broken')
  })
})
