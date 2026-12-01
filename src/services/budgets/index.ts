import { BrowserStorageRepository } from '../storage/storageRepository'
import { BudgetRepository } from './budgetRepository'
export const budgetRepository = new BudgetRepository(new BrowserStorageRepository())
