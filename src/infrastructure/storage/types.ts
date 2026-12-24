import type {
  IAccountRepository,
  IAllocationRepository,
  IAuthRepository,
  IBillRepository,
  IBudgetRepository,
  ICategoryRepository,
  IDataPortabilityRepository,
  IDebtRepository,
  IFinancialGoalRepository,
  IHabitRepository,
  IJournalRepository,
  IPersonalGoalRepository,
  ISettingsRepository,
  ITaskRepository,
  ITransactionRepository,
  IWishlistRepository,
} from '@/domain/repositories'

export type StorageDriver = 'memory' | 'indexeddb' | 'rest-api'

export interface RepositoryRegistry {
  driver: StorageDriver
  auth: IAuthRepository
  accounts: IAccountRepository
  transactions: ITransactionRepository
  categories: ICategoryRepository
  budgets: IBudgetRepository
  financialGoals: IFinancialGoalRepository
  debts: IDebtRepository
  bills: IBillRepository
  allocations: IAllocationRepository
  wishlist: IWishlistRepository
  tasks: ITaskRepository
  habits: IHabitRepository
  personalGoals: IPersonalGoalRepository
  journal: IJournalRepository
  settings: ISettingsRepository
  portability: IDataPortabilityRepository
}
