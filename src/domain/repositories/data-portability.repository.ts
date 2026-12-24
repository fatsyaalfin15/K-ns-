import type {
  Account,
  AllocationEnvelope,
  BillSubscription,
  Budget,
  DebtRecord,
  FinancialGoal,
  Habit,
  JournalEntry,
  PersonalGoal,
  Task,
  Transaction,
  TransactionCategory,
  UserSettings,
  WishlistItem,
} from '@/domain/models'

export interface KarsaBackupPayload {
  schemaVersion: 1
  exportedAt: string
  data: {
    accounts: Account[]
    categories: TransactionCategory[]
    transactions: Transaction[]
    budgets: Budget[]
    financialGoals: FinancialGoal[]
    debts?: DebtRecord[]
    bills?: BillSubscription[]
    allocations?: AllocationEnvelope[]
    wishlist?: WishlistItem[]
    tasks: Task[]
    habits: Habit[]
    personalGoals: PersonalGoal[]
    journalEntries?: JournalEntry[]
    settings: UserSettings
  }
}

export interface LocalStorageStats {
  accounts: number
  transactions: number
  budgets: number
  financialGoals: number
  debts: number
  bills: number
  allocations: number
  wishlist: number
  tasks: number
  habits: number
  personalGoals: number
  journalEntries: number
}

export interface IDataPortabilityRepository {
  exportAll(): Promise<KarsaBackupPayload>
  importAll(payload: KarsaBackupPayload): Promise<void>
  getStats(): Promise<LocalStorageStats>
  clearAllData(): Promise<void>
}
