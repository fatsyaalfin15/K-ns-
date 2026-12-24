import Dexie, { type EntityTable } from 'dexie'
import type {
  Account,
  AllocationEnvelope,
  AuthUser,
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
import {
  createDefaultSettings,
  DEFAULT_CATEGORIES,
} from '@/infrastructure/storage/memory/seed-data'

const LEGACY_DUMMY_ACCOUNT_IDS = ['acc-bca', 'acc-jago', 'acc-gopay', 'acc-cash']
const LEGACY_DUMMY_TX_IDS = ['tx-1', 'tx-2', 'tx-3', 'tx-4', 'tx-5', 'tx-6', 'tx-7']
const LEGACY_DUMMY_BUDGET_IDS = ['bdg-food', 'bdg-housing', 'bdg-transport']
const LEGACY_DUMMY_GOAL_IDS = ['goal-emergency', 'goal-macbook']
const LEGACY_DUMMY_DEBT_IDS = ['debt-1', 'debt-2']
const LEGACY_DUMMY_TASK_IDS = ['task-1', 'task-2', 'task-3', 'task-4', 'task-5']
const LEGACY_DUMMY_HABIT_IDS = ['hab-1', 'hab-2', 'hab-3', 'hab-4']
const LEGACY_DUMMY_PGOAL_IDS = ['pgoal-1']

export class KarsaDatabase extends Dexie {
  accounts!: EntityTable<Account, 'id'>
  categories!: EntityTable<TransactionCategory, 'id'>
  transactions!: EntityTable<Transaction, 'id'>
  budgets!: EntityTable<Budget, 'id'>
  financialGoals!: EntityTable<FinancialGoal, 'id'>
  debts!: EntityTable<DebtRecord, 'id'>
  bills!: EntityTable<BillSubscription, 'id'>
  allocations!: EntityTable<AllocationEnvelope, 'id'>
  wishlist!: EntityTable<WishlistItem, 'id'>
  tasks!: EntityTable<Task, 'id'>
  habits!: EntityTable<Habit, 'id'>
  personalGoals!: EntityTable<PersonalGoal, 'id'>
  journalEntries!: EntityTable<JournalEntry, 'id'>
  settings!: EntityTable<UserSettings, 'id'>
  authUsers!: EntityTable<AuthUser, 'id'>

  constructor() {
    super('karsa-financial-life-db')

    this.version(1).stores({
      accounts: 'id, type, isArchived, updatedAt',
      categories: 'id, type, name',
      transactions: 'id, accountId, toAccountId, categoryId, type, date, isRecurring',
      budgets: 'id, categoryId, month, [categoryId+month]',
      financialGoals: 'id, status, deadline',
      tasks: 'id, status, priority, dueDate',
      habits: 'id, frequency',
      personalGoals: 'id, targetDate',
      settings: 'id',
    })

    this.version(2).stores({
      debts: 'id, direction, status, dueDate',
    })

    this.version(3).stores({
      authUsers: 'id, &email',
    })

    // v4: Remove legacy dummy sample records if present from earlier dev builds,
    // while keeping any user-created data, auth accounts, and default categories intact.
    this.version(4)
      .stores({})
      .upgrade(async (tx) => {
        await tx.table('accounts').bulkDelete(LEGACY_DUMMY_ACCOUNT_IDS)
        await tx.table('transactions').bulkDelete(LEGACY_DUMMY_TX_IDS)
        const allTx = (await tx.table('transactions').toArray()) as Transaction[]
        const histIds = allTx
          .filter((item) => item.id.startsWith('tx-hist-'))
          .map((item) => item.id)
        if (histIds.length > 0) {
          await tx.table('transactions').bulkDelete(histIds)
        }
        await tx.table('budgets').bulkDelete(LEGACY_DUMMY_BUDGET_IDS)
        await tx.table('financialGoals').bulkDelete(LEGACY_DUMMY_GOAL_IDS)
        await tx.table('debts').bulkDelete(LEGACY_DUMMY_DEBT_IDS)
        await tx.table('tasks').bulkDelete(LEGACY_DUMMY_TASK_IDS)
        await tx.table('habits').bulkDelete(LEGACY_DUMMY_HABIT_IDS)
        await tx.table('personalGoals').bulkDelete(LEGACY_DUMMY_PGOAL_IDS)

        const existingSettings = (await tx.table('settings').get('default')) as
          | UserSettings
          | undefined
        if (existingSettings?.profile.email === 'raka@karsa.app') {
          await tx.table('settings').put(createDefaultSettings())
        }
      })

    // v5: Add Bills & Subscriptions, Salary Allocations, Wishlist, and Daily Journal tables
    this.version(5).stores({
      bills: 'id, cycle, dueDay, lastPaidMonth',
      allocations: 'id, name',
      wishlist: 'id, status, priority, coolOffUntil',
      journalEntries: 'id, date, mood',
    })
  }
}

export const db = new KarsaDatabase()

let initPromise: Promise<void> | null = null

export async function initializeDefaultMetadata(): Promise<void> {
  await db.transaction(
    'rw',
    [
      db.accounts,
      db.categories,
      db.transactions,
      db.budgets,
      db.financialGoals,
      db.debts,
      db.tasks,
      db.habits,
      db.personalGoals,
      db.settings,
    ],
    async () => {
      // Ensure any leftover legacy dummy records from earlier builds are always purged
      await db.accounts.bulkDelete(LEGACY_DUMMY_ACCOUNT_IDS)
      await db.transactions.bulkDelete(LEGACY_DUMMY_TX_IDS)
      const histIds = (await db.transactions.toArray())
        .filter((item) => item.id.startsWith('tx-hist-'))
        .map((item) => item.id)
      if (histIds.length > 0) {
        await db.transactions.bulkDelete(histIds)
      }
      await db.budgets.bulkDelete(LEGACY_DUMMY_BUDGET_IDS)
      await db.financialGoals.bulkDelete(LEGACY_DUMMY_GOAL_IDS)
      await db.debts.bulkDelete(LEGACY_DUMMY_DEBT_IDS)
      await db.tasks.bulkDelete(LEGACY_DUMMY_TASK_IDS)
      await db.habits.bulkDelete(LEGACY_DUMMY_HABIT_IDS)
      await db.personalGoals.bulkDelete(LEGACY_DUMMY_PGOAL_IDS)

      const categoryCount = await db.categories.count()
      if (categoryCount === 0) {
        await db.categories.bulkPut(DEFAULT_CATEGORIES)
      }
      const existingSettings = await db.settings.get('default')
      if (!existingSettings || existingSettings.profile.email === 'raka@karsa.app') {
        await db.settings.put(createDefaultSettings())
      }
    },
  )
}

export function ensureDatabaseSeeded(): Promise<void> {
  if (!initPromise) {
    initPromise = initializeDefaultMetadata().catch((err) => {
      initPromise = null
      throw err
    })
  }
  return initPromise
}
