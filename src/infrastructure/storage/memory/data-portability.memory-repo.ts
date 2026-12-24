import type {
  IDataPortabilityRepository,
  KarsaBackupPayload,
  LocalStorageStats,
} from '@/domain/repositories'
import type { RepositoryRegistry } from '../types'

export class MemoryDataPortabilityRepository implements IDataPortabilityRepository {
  private readonly getRegistry: () => Omit<RepositoryRegistry, 'portability'>

  constructor(getRegistry: () => Omit<RepositoryRegistry, 'portability'>) {
    this.getRegistry = getRegistry
  }

  async exportAll(): Promise<KarsaBackupPayload> {
    const r = this.getRegistry()
    const [
      accounts,
      categories,
      transactions,
      budgets,
      financialGoals,
      debts,
      bills,
      allocations,
      wishlist,
      tasks,
      habits,
      personalGoals,
      journalEntries,
      settings,
    ] = await Promise.all([
      r.accounts.findAll(),
      r.categories.findAll(),
      r.transactions.findAll(),
      r.budgets.findAll(),
      r.financialGoals.findAll(),
      r.debts.findAll(),
      r.bills.findAll(),
      r.allocations.findAll(),
      r.wishlist.findAll(),
      r.tasks.findAll(),
      r.habits.findAll(),
      r.personalGoals.findAll(),
      r.journal.findAll(),
      r.settings.get(),
    ])
    return {
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      data: {
        accounts,
        categories,
        transactions,
        budgets,
        financialGoals,
        debts,
        bills,
        allocations,
        wishlist,
        tasks,
        habits,
        personalGoals,
        journalEntries,
        settings,
      },
    }
  }

  async importAll(): Promise<void> {
    // Supported primarily by IndexedDB / REST drivers
  }

  async getStats(): Promise<LocalStorageStats> {
    const exported = await this.exportAll()
    return {
      accounts: exported.data.accounts.length,
      transactions: exported.data.transactions.length,
      budgets: exported.data.budgets.length,
      financialGoals: exported.data.financialGoals.length,
      debts: exported.data.debts?.length ?? 0,
      bills: exported.data.bills?.length ?? 0,
      allocations: exported.data.allocations?.length ?? 0,
      wishlist: exported.data.wishlist?.length ?? 0,
      tasks: exported.data.tasks.length,
      habits: exported.data.habits.length,
      personalGoals: exported.data.personalGoals.length,
      journalEntries: exported.data.journalEntries?.length ?? 0,
    }
  }

  async clearAllData(): Promise<void> {
    // No-op in memory mode
  }
}
