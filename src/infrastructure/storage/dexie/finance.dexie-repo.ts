import type {
  Account,
  AllocationEnvelope,
  BillSubscription,
  Budget,
  CashflowPoint,
  DebtRecord,
  FinancialGoal,
  Transaction,
  TransactionCategory,
  TransactionFilter,
  WishlistItem,
} from '@/domain/models'
import type {
  CreateAccountInput,
  CreateAllocationInput,
  CreateBillInput,
  CreateBudgetInput,
  CreateDebtInput,
  CreateFinancialGoalInput,
  CreateTransactionInput,
  CreateWishlistInput,
  IAccountRepository,
  IAllocationRepository,
  IBillRepository,
  IBudgetRepository,
  ICategoryRepository,
  IDebtRepository,
  IFinancialGoalRepository,
  ITransactionRepository,
  IWishlistRepository,
  UpdateAccountInput,
  UpdateAllocationInput,
  UpdateBillInput,
  UpdateBudgetInput,
  UpdateDebtInput,
  UpdateFinancialGoalInput,
  UpdateTransactionInput,
  UpdateWishlistInput,
} from '@/domain/repositories'
import { db, ensureDatabaseSeeded } from './karsa-db'

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

const MONTH_LABELS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
]

function toYearMonth(isoDate: string): string {
  const d = new Date(isoDate)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

export class DexieAccountRepository implements IAccountRepository {
  async findAll(): Promise<Account[]> {
    await ensureDatabaseSeeded()
    return db.accounts.toArray()
  }

  async findActive(): Promise<Account[]> {
    await ensureDatabaseSeeded()
    const all = await db.accounts.toArray()
    return all.filter((a) => !a.isArchived)
  }

  async findById(id: string): Promise<Account | null> {
    await ensureDatabaseSeeded()
    return (await db.accounts.get(id)) ?? null
  }

  async create(input: CreateAccountInput): Promise<Account> {
    await ensureDatabaseSeeded()
    const now = new Date().toISOString()
    const entity: Account = {
      ...input,
      id: makeId('acc'),
      createdAt: now,
      updatedAt: now,
    }
    await db.accounts.add(entity)
    return entity
  }

  async update(id: string, input: UpdateAccountInput): Promise<Account> {
    await ensureDatabaseSeeded()
    const existing = await db.accounts.get(id)
    if (!existing) throw new Error(`Akun tidak ditemukan: ${id}`)
    const updated: Account = {
      ...existing,
      ...input,
      updatedAt: new Date().toISOString(),
    }
    await db.accounts.put(updated)
    return updated
  }

  async delete(id: string): Promise<void> {
    await ensureDatabaseSeeded()
    await db.accounts.delete(id)
  }
}

export class DexieTransactionRepository implements ITransactionRepository {
  async findAll(): Promise<Transaction[]> {
    await ensureDatabaseSeeded()
    const all = await db.transactions.toArray()
    return all.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  }

  async findById(id: string): Promise<Transaction | null> {
    await ensureDatabaseSeeded()
    return (await db.transactions.get(id)) ?? null
  }

  async findByFilter(filter: TransactionFilter): Promise<Transaction[]> {
    await ensureDatabaseSeeded()
    let items = await db.transactions.toArray()

    if (filter.type) {
      items = items.filter((t) => t.type === filter.type)
    }
    if (filter.accountId) {
      items = items.filter(
        (t) => t.accountId === filter.accountId || t.toAccountId === filter.accountId,
      )
    }
    if (filter.categoryId) {
      items = items.filter((t) => t.categoryId === filter.categoryId)
    }
    if (filter.month) {
      items = items.filter((t) => toYearMonth(t.date) === filter.month)
    }
    if (filter.isRecurring !== undefined) {
      items = items.filter((t) => t.isRecurring === filter.isRecurring)
    }
    if (filter.search) {
      const q = filter.search.trim().toLowerCase()
      if (q) {
        items = items.filter(
          (t) =>
            t.title.toLowerCase().includes(q) ||
            t.categoryName.toLowerCase().includes(q) ||
            t.accountName.toLowerCase().includes(q) ||
            (t.toAccountName?.toLowerCase().includes(q) ?? false) ||
            (t.notes?.toLowerCase().includes(q) ?? false),
        )
      }
    }
    if (filter.startDate) {
      items = items.filter((t) => t.date >= filter.startDate!)
    }
    if (filter.endDate) {
      items = items.filter((t) => t.date <= filter.endDate!)
    }

    items.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

    if (filter.limit && filter.limit > 0) {
      items = items.slice(0, filter.limit)
    }

    return items
  }

  async getMonthlyCashflow(months: number): Promise<CashflowPoint[]> {
    await ensureDatabaseSeeded()
    const safeMonths = Math.max(1, months)
    const now = new Date()
    const bucketMap = new Map<string, CashflowPoint>()

    for (let i = safeMonths - 1; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
      bucketMap.set(key, {
        month: key,
        label: MONTH_LABELS[d.getMonth()],
        income: 0,
        expense: 0,
        savings: 0,
      })
    }

    const allTx = await db.transactions.toArray()
    for (const tx of allTx) {
      if (tx.type === 'transfer') continue
      const key = toYearMonth(tx.date)
      const point = bucketMap.get(key)
      if (!point) continue
      if (tx.type === 'income') {
        point.income += tx.amount
      } else if (tx.type === 'expense') {
        point.expense += tx.amount
      }
    }

    const result: CashflowPoint[] = []
    for (const point of bucketMap.values()) {
      point.savings = point.income - point.expense
      result.push(point)
    }
    return result
  }

  async create(input: CreateTransactionInput): Promise<Transaction> {
    await ensureDatabaseSeeded()
    const now = new Date().toISOString()
    const entity: Transaction = {
      ...input,
      id: makeId('tx'),
      createdAt: now,
      updatedAt: now,
    }
    await db.transactions.add(entity)
    return entity
  }

  async update(id: string, input: UpdateTransactionInput): Promise<Transaction> {
    await ensureDatabaseSeeded()
    const existing = await db.transactions.get(id)
    if (!existing) throw new Error(`Transaksi tidak ditemukan: ${id}`)
    const updated: Transaction = {
      ...existing,
      ...input,
      updatedAt: new Date().toISOString(),
    }
    await db.transactions.put(updated)
    return updated
  }

  async delete(id: string): Promise<void> {
    await ensureDatabaseSeeded()
    await db.transactions.delete(id)
  }
}

export class DexieCategoryRepository implements ICategoryRepository {
  async findAll(): Promise<TransactionCategory[]> {
    await ensureDatabaseSeeded()
    return db.categories.toArray()
  }

  async findByType(type: 'income' | 'expense'): Promise<TransactionCategory[]> {
    await ensureDatabaseSeeded()
    return db.categories.where('type').equals(type).toArray()
  }

  async findById(id: string): Promise<TransactionCategory | null> {
    await ensureDatabaseSeeded()
    return (await db.categories.get(id)) ?? null
  }

  async create(input: Omit<TransactionCategory, 'id'>): Promise<TransactionCategory> {
    await ensureDatabaseSeeded()
    const entity: TransactionCategory = {
      ...input,
      id: makeId('cat'),
    }
    await db.categories.add(entity)
    return entity
  }

  async update(
    id: string,
    input: Partial<Omit<TransactionCategory, 'id'>>,
  ): Promise<TransactionCategory> {
    await ensureDatabaseSeeded()
    const existing = await db.categories.get(id)
    if (!existing) throw new Error(`Kategori tidak ditemukan: ${id}`)
    const updated: TransactionCategory = {
      ...existing,
      ...input,
    }
    await db.categories.put(updated)
    return updated
  }

  async delete(id: string): Promise<void> {
    await ensureDatabaseSeeded()
    await db.categories.delete(id)
  }
}

export class DexieBudgetRepository implements IBudgetRepository {
  async findAll(): Promise<Budget[]> {
    await ensureDatabaseSeeded()
    return db.budgets.toArray()
  }

  async findByMonth(month: string): Promise<Budget[]> {
    await ensureDatabaseSeeded()
    return db.budgets.where('month').equals(month).toArray()
  }

  async findById(id: string): Promise<Budget | null> {
    await ensureDatabaseSeeded()
    return (await db.budgets.get(id)) ?? null
  }

  async create(input: CreateBudgetInput): Promise<Budget> {
    await ensureDatabaseSeeded()
    const now = new Date().toISOString()
    const entity: Budget = {
      ...input,
      id: makeId('bdg'),
      createdAt: now,
      updatedAt: now,
    }
    await db.budgets.add(entity)
    return entity
  }

  async update(id: string, input: UpdateBudgetInput): Promise<Budget> {
    await ensureDatabaseSeeded()
    const existing = await db.budgets.get(id)
    if (!existing) throw new Error(`Anggaran tidak ditemukan: ${id}`)
    const updated: Budget = {
      ...existing,
      ...input,
      updatedAt: new Date().toISOString(),
    }
    await db.budgets.put(updated)
    return updated
  }

  async delete(id: string): Promise<void> {
    await ensureDatabaseSeeded()
    await db.budgets.delete(id)
  }
}

export class DexieFinancialGoalRepository implements IFinancialGoalRepository {
  async findAll(): Promise<FinancialGoal[]> {
    await ensureDatabaseSeeded()
    return db.financialGoals.toArray()
  }

  async findActive(): Promise<FinancialGoal[]> {
    await ensureDatabaseSeeded()
    return db.financialGoals.where('status').equals('active').toArray()
  }

  async findById(id: string): Promise<FinancialGoal | null> {
    await ensureDatabaseSeeded()
    return (await db.financialGoals.get(id)) ?? null
  }

  async create(input: CreateFinancialGoalInput): Promise<FinancialGoal> {
    await ensureDatabaseSeeded()
    const now = new Date().toISOString()
    const entity: FinancialGoal = {
      ...input,
      id: makeId('goal'),
      createdAt: now,
      updatedAt: now,
    }
    await db.financialGoals.add(entity)
    return entity
  }

  async update(id: string, input: UpdateFinancialGoalInput): Promise<FinancialGoal> {
    await ensureDatabaseSeeded()
    const existing = await db.financialGoals.get(id)
    if (!existing) throw new Error(`Target keuangan tidak ditemukan: ${id}`)
    const updated: FinancialGoal = {
      ...existing,
      ...input,
      updatedAt: new Date().toISOString(),
    }
    await db.financialGoals.put(updated)
    return updated
  }

  async delete(id: string): Promise<void> {
    await ensureDatabaseSeeded()
    await db.financialGoals.delete(id)
  }
}

export class DexieDebtRepository implements IDebtRepository {
  async findAll(): Promise<DebtRecord[]> {
    await ensureDatabaseSeeded()
    const all = await db.debts.toArray()
    return all.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }

  async findById(id: string): Promise<DebtRecord | null> {
    await ensureDatabaseSeeded()
    return (await db.debts.get(id)) ?? null
  }

  async create(input: CreateDebtInput): Promise<DebtRecord> {
    await ensureDatabaseSeeded()
    const now = new Date().toISOString()
    const entity: DebtRecord = {
      ...input,
      id: makeId('debt'),
      createdAt: now,
      updatedAt: now,
    }
    await db.debts.add(entity)
    return entity
  }

  async update(id: string, input: UpdateDebtInput): Promise<DebtRecord> {
    await ensureDatabaseSeeded()
    const existing = await db.debts.get(id)
    if (!existing) throw new Error(`Catatan utang/piutang tidak ditemukan: ${id}`)
    const updated: DebtRecord = {
      ...existing,
      ...input,
      updatedAt: new Date().toISOString(),
    }
    await db.debts.put(updated)
    return updated
  }

  async delete(id: string): Promise<void> {
    await ensureDatabaseSeeded()
    await db.debts.delete(id)
  }
}

export class DexieBillRepository implements IBillRepository {
  async findAll(): Promise<BillSubscription[]> {
    await ensureDatabaseSeeded()
    const all = await db.bills.toArray()
    return all.sort((a, b) => a.dueDay - b.dueDay)
  }

  async findById(id: string): Promise<BillSubscription | null> {
    await ensureDatabaseSeeded()
    return (await db.bills.get(id)) ?? null
  }

  async create(input: CreateBillInput): Promise<BillSubscription> {
    await ensureDatabaseSeeded()
    const now = new Date().toISOString()
    const entity: BillSubscription = {
      ...input,
      id: makeId('bill'),
      createdAt: now,
      updatedAt: now,
    }
    await db.bills.add(entity)
    return entity
  }

  async update(id: string, input: UpdateBillInput): Promise<BillSubscription> {
    await ensureDatabaseSeeded()
    const existing = await db.bills.get(id)
    if (!existing) throw new Error(`Tagihan tidak ditemukan: ${id}`)
    const updated: BillSubscription = {
      ...existing,
      ...input,
      updatedAt: new Date().toISOString(),
    }
    await db.bills.put(updated)
    return updated
  }

  async delete(id: string): Promise<void> {
    await ensureDatabaseSeeded()
    await db.bills.delete(id)
  }
}

export class DexieAllocationRepository implements IAllocationRepository {
  async findAll(): Promise<AllocationEnvelope[]> {
    await ensureDatabaseSeeded()
    const all = await db.allocations.toArray()
    return all.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
  }

  async findById(id: string): Promise<AllocationEnvelope | null> {
    await ensureDatabaseSeeded()
    return (await db.allocations.get(id)) ?? null
  }

  async create(input: CreateAllocationInput): Promise<AllocationEnvelope> {
    await ensureDatabaseSeeded()
    const now = new Date().toISOString()
    const entity: AllocationEnvelope = {
      ...input,
      id: makeId('alloc'),
      createdAt: now,
      updatedAt: now,
    }
    await db.allocations.add(entity)
    return entity
  }

  async update(id: string, input: UpdateAllocationInput): Promise<AllocationEnvelope> {
    await ensureDatabaseSeeded()
    const existing = await db.allocations.get(id)
    if (!existing) throw new Error(`Pos dana tidak ditemukan: ${id}`)
    const updated: AllocationEnvelope = {
      ...existing,
      ...input,
      updatedAt: new Date().toISOString(),
    }
    await db.allocations.put(updated)
    return updated
  }

  async delete(id: string): Promise<void> {
    await ensureDatabaseSeeded()
    await db.allocations.delete(id)
  }
}

export class DexieWishlistRepository implements IWishlistRepository {
  async findAll(): Promise<WishlistItem[]> {
    await ensureDatabaseSeeded()
    const all = await db.wishlist.toArray()
    return all.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }

  async findById(id: string): Promise<WishlistItem | null> {
    await ensureDatabaseSeeded()
    return (await db.wishlist.get(id)) ?? null
  }

  async create(input: CreateWishlistInput): Promise<WishlistItem> {
    await ensureDatabaseSeeded()
    const now = new Date().toISOString()
    const entity: WishlistItem = {
      ...input,
      id: makeId('wish'),
      createdAt: now,
      updatedAt: now,
    }
    await db.wishlist.add(entity)
    return entity
  }

  async update(id: string, input: UpdateWishlistInput): Promise<WishlistItem> {
    await ensureDatabaseSeeded()
    const existing = await db.wishlist.get(id)
    if (!existing) throw new Error(`Wishlist tidak ditemukan: ${id}`)
    const updated: WishlistItem = {
      ...existing,
      ...input,
      updatedAt: new Date().toISOString(),
    }
    await db.wishlist.put(updated)
    return updated
  }

  async delete(id: string): Promise<void> {
    await ensureDatabaseSeeded()
    await db.wishlist.delete(id)
  }
}
