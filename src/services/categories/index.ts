import { BrowserStorageRepository } from '../storage/storageRepository'
import { CategoryRepository } from './categoryRepository'
export const categoryRepository = new CategoryRepository(new BrowserStorageRepository())
