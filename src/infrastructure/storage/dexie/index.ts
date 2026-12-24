import type { RepositoryRegistry } from '../types'
import { DexieAuthRepository } from './auth.dexie-repo'
import { DexieDataPortabilityRepository } from './data-portability.dexie-repo'
import {
  DexieAccountRepository,
  DexieAllocationRepository,
  DexieBillRepository,
  DexieBudgetRepository,
  DexieCategoryRepository,
  DexieDebtRepository,
  DexieFinancialGoalRepository,
  DexieTransactionRepository,
  DexieWishlistRepository,
} from './finance.dexie-repo'
import {
  DexieHabitRepository,
  DexieJournalRepository,
  DexiePersonalGoalRepository,
  DexieTaskRepository,
} from './productivity.dexie-repo'
import { DexieSettingsRepository } from './settings.dexie-repo'

export function createDexieRepositoryRegistry(): RepositoryRegistry {
  return {
    driver: 'indexeddb',
    auth: new DexieAuthRepository(),
    accounts: new DexieAccountRepository(),
    transactions: new DexieTransactionRepository(),
    categories: new DexieCategoryRepository(),
    budgets: new DexieBudgetRepository(),
    financialGoals: new DexieFinancialGoalRepository(),
    debts: new DexieDebtRepository(),
    bills: new DexieBillRepository(),
    allocations: new DexieAllocationRepository(),
    wishlist: new DexieWishlistRepository(),
    tasks: new DexieTaskRepository(),
    habits: new DexieHabitRepository(),
    personalGoals: new DexiePersonalGoalRepository(),
    journal: new DexieJournalRepository(),
    settings: new DexieSettingsRepository(),
    portability: new DexieDataPortabilityRepository(),
  }
}
