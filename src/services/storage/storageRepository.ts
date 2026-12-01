export type StorageOperation = 'read' | 'write' | 'remove'

export class StorageRepositoryError extends Error {
  readonly operation: StorageOperation
  constructor(operation: StorageOperation, message: string, options?: ErrorOptions) {
    super(message, options)
    this.operation = operation
    this.name = 'StorageRepositoryError'
  }
}

export interface StorageRepository {
  read(key: string): string | null
  write(key: string, value: string): void
  remove(key: string): void
}

export class BrowserStorageRepository implements StorageRepository {
  read(key: string): string | null {
    try {
      return window.localStorage.getItem(key)
    } catch (cause) {
      throw new StorageRepositoryError('read', 'Não foi possível ler os dados salvos neste navegador.', { cause })
    }
  }

  write(key: string, value: string): void {
    try {
      window.localStorage.setItem(key, value)
    } catch (cause) {
      throw new StorageRepositoryError('write', 'Não foi possível salvar os dados neste navegador.', { cause })
    }
  }

  remove(key: string): void {
    try {
      window.localStorage.removeItem(key)
    } catch (cause) {
      throw new StorageRepositoryError('remove', 'Não foi possível remover os dados deste navegador.', { cause })
    }
  }
}

