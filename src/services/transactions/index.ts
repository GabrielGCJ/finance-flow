import { BrowserStorageRepository } from '../storage/storageRepository'
import { TransactionRepository } from './transactionRepository'

export const transactionRepository = new TransactionRepository(new BrowserStorageRepository())
