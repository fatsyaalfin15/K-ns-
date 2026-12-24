import type {
  IDataPortabilityRepository,
  KarsaBackupPayload,
  LocalStorageStats,
} from '@/domain/repositories'
import {
  createDefaultSettings,
  DEFAULT_CATEGORIES,
} from '@/infrastructure/storage/memory/seed-data'
import { db, ensureDatabaseSeeded } from './karsa-db'

export class DexieDataPortabilityRepository implements IDataPortabilityRepository {
  async exportAll(): Promise<KarsaBackupPayload> {
    await ensureDatabaseSeeded()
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
      db.accounts.toArray(),
      db.categories.toArray(),
      db.transactions.toArray(),
      db.budgets.toArray(),
      db.financialGoals.toArray(),
      db.debts.toArray(),
      db.bills.toArray(),
      db.allocations.toArray(),
      db.wishlist.toArray(),
      db.tasks.toArray(),
      db.habits.toArray(),
      db.personalGoals.toArray(),
      db.journalEntries.toArray(),
      db.settings.get('default'),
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
        settings: settings ?? createDefaultSettings(),
      },
    }
  }

  async importAll(payload: KarsaBackupPayload): Promise<void> {
    await db.transaction(
      'rw',
      [
        db.accounts,
        db.categories,
        db.transactions,
        db.budgets,
        db.financialGoals,
        db.debts,
        db.bills,
        db.allocations,
        db.wishlist,
        db.tasks,
        db.habits,
        db.personalGoals,
        db.journalEntries,
        db.settings,
      ],
      async () => {
        await Promise.all([
          db.accounts.clear(),
          db.categories.clear(),
          db.transactions.clear(),
          db.budgets.clear(),
          db.financialGoals.clear(),
          db.debts.clear(),
          db.bills.clear(),
          db.allocations.clear(),
          db.wishlist.clear(),
          db.tasks.clear(),
          db.habits.clear(),
          db.personalGoals.clear(),
          db.journalEntries.clear(),
          db.settings.clear(),
        ])

        const categories =
          payload.data.categories.length > 0 ? payload.data.categories : DEFAULT_CATEGORIES

        await Promise.all([
          db.accounts.bulkPut(payload.data.accounts ?? []),
          db.categories.bulkPut(categories),
          db.transactions.bulkPut(payload.data.transactions),
          db.budgets.bulkPut(payload.data.budgets),
          db.financialGoals.bulkPut(payload.data.financialGoals),
          db.debts.bulkPut(payload.data.debts ?? []),
          db.bills.bulkPut(payload.data.bills ?? []),
          db.allocations.bulkPut(payload.data.allocations ?? []),
          db.wishlist.bulkPut(payload.data.wishlist ?? []),
          db.tasks.bulkPut(payload.data.tasks),
          db.habits.bulkPut(payload.data.habits),
          db.personalGoals.bulkPut(payload.data.personalGoals),
          db.journalEntries.bulkPut(payload.data.journalEntries ?? []),
          db.settings.put({ ...payload.data.settings, id: 'default' }),
        ])
      },
    )
  }

  async getStats(): Promise<LocalStorageStats> {
    await ensureDatabaseSeeded()
    const [
      accounts,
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
    ] = await Promise.all([
      db.accounts.count(),
      db.transactions.count(),
      db.budgets.count(),
      db.financialGoals.count(),
      db.debts.count(),
      db.bills.count(),
      db.allocations.count(),
      db.wishlist.count(),
      db.tasks.count(),
      db.habits.count(),
      db.personalGoals.count(),
      db.journalEntries.count(),
    ])
    return {
      accounts,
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
    }
  }

  async clearAllData(): Promise<void> {
    const currentSettings = (await db.settings.get('default')) ?? createDefaultSettings()
    await db.transaction(
      'rw',
      [
        db.accounts,
        db.categories,
        db.transactions,
        db.budgets,
        db.financialGoals,
        db.debts,
        db.bills,
        db.allocations,
        db.wishlist,
        db.tasks,
        db.habits,
        db.personalGoals,
        db.journalEntries,
        db.settings,
      ],
      async () => {
        await Promise.all([
          db.accounts.clear(),
          db.categories.clear(),
          db.transactions.clear(),
          db.budgets.clear(),
          db.financialGoals.clear(),
          db.debts.clear(),
          db.bills.clear(),
          db.allocations.clear(),
          db.wishlist.clear(),
          db.tasks.clear(),
          db.habits.clear(),
          db.personalGoals.clear(),
          db.journalEntries.clear(),
        ])
        await db.categories.bulkPut(DEFAULT_CATEGORIES)
        await db.settings.put({ ...currentSettings, id: 'default' })
      },
    )
  }
}
