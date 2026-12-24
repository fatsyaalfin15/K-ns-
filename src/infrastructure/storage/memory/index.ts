import type { RepositoryRegistry } from '../types'
import { MemoryAuthRepository } from './auth.memory-repo'
import { MemoryDataPortabilityRepository } from './data-portability.memory-repo'
import {
  MemoryAccountRepository,
  MemoryAllocationRepository,
  MemoryBillRepository,
  MemoryBudgetRepository,
  MemoryCategoryRepository,
  MemoryDebtRepository,
  MemoryFinancialGoalRepository,
  MemoryTransactionRepository,
  MemoryWishlistRepository,
} from './finance.memory-repo'
import {
  MemoryHabitRepository,
  MemoryJournalRepository,
  MemoryPersonalGoalRepository,
  MemoryTaskRepository,
} from './productivity.memory-repo'
import { MemorySettingsRepository } from './settings.memory-repo'

export function createMemoryRepositoryRegistry(): RepositoryRegistry {
  const base: Omit<RepositoryRegistry, 'portability'> = {
    driver: 'memory',
    auth: new MemoryAuthRepository(),
    accounts: new MemoryAccountRepository(),
    transactions: new MemoryTransactionRepository(),
    categories: new MemoryCategoryRepository(),
    budgets: new MemoryBudgetRepository(),
    financialGoals: new MemoryFinancialGoalRepository(),
    debts: new MemoryDebtRepository(),
    bills: new MemoryBillRepository(),
    allocations: new MemoryAllocationRepository(),
    wishlist: new MemoryWishlistRepository(),
    tasks: new MemoryTaskRepository(),
    habits: new MemoryHabitRepository(),
    personalGoals: new MemoryPersonalGoalRepository(),
    journal: new MemoryJournalRepository(),
    settings: new MemorySettingsRepository(),
  }

  return {
    ...base,
    portability: new MemoryDataPortabilityRepository(() => base),
  }
}
