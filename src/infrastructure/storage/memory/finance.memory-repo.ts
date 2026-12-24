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
import { DEFAULT_CATEGORIES } from './seed-data'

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

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

export class MemoryAccountRepository implements IAccountRepository {
  private items: Account[] = []

  async findAll(): Promise<Account[]> {
    return structuredClone(this.items)
  }

  async findActive(): Promise<Account[]> {
    return structuredClone(this.items.filter((a) => !a.isArchived))
  }

  async findById(id: string): Promise<Account | null> {
    const found = this.items.find((a) => a.id === id)
    return found ? structuredClone(found) : null
  }

  async create(input: CreateAccountInput): Promise<Account> {
    const now = new Date().toISOString()
    const created: Account = {
      ...input,
      id: makeId('acc'),
      createdAt: now,
      updatedAt: now,
    }
    this.items.push(created)
    return structuredClone(created)
  }

  async update(id: string, input: UpdateAccountInput): Promise<Account> {
    const index = this.items.findIndex((a) => a.id === id)
    if (index === -1) throw new Error(`Account not found: ${id}`)
    const updated: Account = {
      ...this.items[index],
      ...input,
      updatedAt: new Date().toISOString(),
    }
    this.items[index] = updated
    return structuredClone(updated)
  }

  async delete(id: string): Promise<void> {
    this.items = this.items.filter((a) => a.id !== id)
  }
}

export class MemoryTransactionRepository implements ITransactionRepository {
  private items: Transaction[] = []

  async findAll(): Promise<Transaction[]> {
    return structuredClone(
      [...this.items].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    )
  }

  async findById(id: string): Promise<Transaction | null> {
    const found = this.items.find((t) => t.id === id)
    return found ? structuredClone(found) : null
  }

  async findByFilter(filter: TransactionFilter): Promise<Transaction[]> {
    let result = [...this.items]

    if (filter.type) {
      result = result.filter((t) => t.type === filter.type)
    }
    if (filter.accountId) {
      result = result.filter((t) => t.accountId === filter.accountId)
    }
    if (filter.categoryId) {
      result = result.filter((t) => t.categoryId === filter.categoryId)
    }
    if (filter.search) {
      const q = filter.search.toLowerCase()
      result = result.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.categoryName.toLowerCase().includes(q) ||
          t.accountName.toLowerCase().includes(q),
      )
    }
    if (filter.startDate) {
      result = result.filter((t) => t.date >= filter.startDate!)
    }
    if (filter.endDate) {
      result = result.filter((t) => t.date <= filter.endDate!)
    }

    result.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

    if (filter.limit && filter.limit > 0) {
      result = result.slice(0, filter.limit)
    }

    return structuredClone(result)
  }

  async getMonthlyCashflow(months: number): Promise<CashflowPoint[]> {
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

    for (const tx of this.items) {
      if (tx.type === 'transfer') continue
      const point = bucketMap.get(toYearMonth(tx.date))
      if (!point) continue
      if (tx.type === 'income') point.income += tx.amount
      else if (tx.type === 'expense') point.expense += tx.amount
    }

    const result: CashflowPoint[] = []
    for (const point of bucketMap.values()) {
      point.savings = point.income - point.expense
      result.push(point)
    }
    return result
  }

  async create(input: CreateTransactionInput): Promise<Transaction> {
    const now = new Date().toISOString()
    const created: Transaction = {
      ...input,
      id: makeId('tx'),
      createdAt: now,
      updatedAt: now,
    }
    this.items.unshift(created)
    return structuredClone(created)
  }

  async update(id: string, input: UpdateTransactionInput): Promise<Transaction> {
    const index = this.items.findIndex((t) => t.id === id)
    if (index === -1) throw new Error(`Transaction not found: ${id}`)
    const updated: Transaction = {
      ...this.items[index],
      ...input,
      updatedAt: new Date().toISOString(),
    }
    this.items[index] = updated
    return structuredClone(updated)
  }

  async delete(id: string): Promise<void> {
    this.items = this.items.filter((t) => t.id !== id)
  }
}

export class MemoryCategoryRepository implements ICategoryRepository {
  private items: TransactionCategory[] = structuredClone(DEFAULT_CATEGORIES)

  async findAll(): Promise<TransactionCategory[]> {
    return structuredClone(this.items)
  }

  async findByType(type: 'income' | 'expense'): Promise<TransactionCategory[]> {
    return structuredClone(this.items.filter((c) => c.type === type))
  }

  async findById(id: string): Promise<TransactionCategory | null> {
    const found = this.items.find((c) => c.id === id)
    return found ? structuredClone(found) : null
  }

  async create(input: Omit<TransactionCategory, 'id'>): Promise<TransactionCategory> {
    const created: TransactionCategory = {
      ...input,
      id: makeId('cat'),
    }
    this.items.push(created)
    return structuredClone(created)
  }

  async update(
    id: string,
    input: Partial<Omit<TransactionCategory, 'id'>>,
  ): Promise<TransactionCategory> {
    const idx = this.items.findIndex((c) => c.id === id)
    if (idx === -1) throw new Error(`Kategori tidak ditemukan: ${id}`)
    const updated: TransactionCategory = { ...this.items[idx], ...input }
    this.items[idx] = updated
    return structuredClone(updated)
  }

  async delete(id: string): Promise<void> {
    this.items = this.items.filter((c) => c.id !== id)
  }
}

export class MemoryBudgetRepository implements IBudgetRepository {
  private items: Budget[] = []

  async findAll(): Promise<Budget[]> {
    return structuredClone(this.items)
  }

  async findByMonth(month: string): Promise<Budget[]> {
    return structuredClone(this.items.filter((b) => b.month === month))
  }

  async findById(id: string): Promise<Budget | null> {
    const found = this.items.find((b) => b.id === id)
    return found ? structuredClone(found) : null
  }

  async create(input: CreateBudgetInput): Promise<Budget> {
    const now = new Date().toISOString()
    const created: Budget = {
      ...input,
      id: makeId('bdg'),
      createdAt: now,
      updatedAt: now,
    }
    this.items.push(created)
    return structuredClone(created)
  }

  async update(id: string, input: UpdateBudgetInput): Promise<Budget> {
    const index = this.items.findIndex((b) => b.id === id)
    if (index === -1) throw new Error(`Budget not found: ${id}`)
    const updated: Budget = {
      ...this.items[index],
      ...input,
      updatedAt: new Date().toISOString(),
    }
    this.items[index] = updated
    return structuredClone(updated)
  }

  async delete(id: string): Promise<void> {
    this.items = this.items.filter((b) => b.id !== id)
  }
}

export class MemoryFinancialGoalRepository implements IFinancialGoalRepository {
  private items: FinancialGoal[] = []

  async findAll(): Promise<FinancialGoal[]> {
    return structuredClone(this.items)
  }

  async findActive(): Promise<FinancialGoal[]> {
    return structuredClone(this.items.filter((g) => g.status === 'active'))
  }

  async findById(id: string): Promise<FinancialGoal | null> {
    const found = this.items.find((g) => g.id === id)
    return found ? structuredClone(found) : null
  }

  async create(input: CreateFinancialGoalInput): Promise<FinancialGoal> {
    const now = new Date().toISOString()
    const created: FinancialGoal = {
      ...input,
      id: makeId('goal'),
      createdAt: now,
      updatedAt: now,
    }
    this.items.push(created)
    return structuredClone(created)
  }

  async update(id: string, input: UpdateFinancialGoalInput): Promise<FinancialGoal> {
    const index = this.items.findIndex((g) => g.id === id)
    if (index === -1) throw new Error(`Goal not found: ${id}`)
    const updated: FinancialGoal = {
      ...this.items[index],
      ...input,
      updatedAt: new Date().toISOString(),
    }
    this.items[index] = updated
    return structuredClone(updated)
  }

  async delete(id: string): Promise<void> {
    this.items = this.items.filter((g) => g.id !== id)
  }
}

export class MemoryDebtRepository implements IDebtRepository {
  private items: DebtRecord[] = []

  async findAll(): Promise<DebtRecord[]> {
    return structuredClone(this.items)
  }

  async findById(id: string): Promise<DebtRecord | null> {
    const found = this.items.find((d) => d.id === id)
    return found ? structuredClone(found) : null
  }

  async create(input: CreateDebtInput): Promise<DebtRecord> {
    const now = new Date().toISOString()
    const created: DebtRecord = {
      ...input,
      id: makeId('debt'),
      createdAt: now,
      updatedAt: now,
    }
    this.items.unshift(created)
    return structuredClone(created)
  }

  async update(id: string, input: UpdateDebtInput): Promise<DebtRecord> {
    const idx = this.items.findIndex((d) => d.id === id)
    if (idx === -1) throw new Error(`Debt not found: ${id}`)
    const updated: DebtRecord = {
      ...this.items[idx],
      ...input,
      updatedAt: new Date().toISOString(),
    }
    this.items[idx] = updated
    return structuredClone(updated)
  }

  async delete(id: string): Promise<void> {
    this.items = this.items.filter((d) => d.id !== id)
  }
}

export class MemoryBillRepository implements IBillRepository {
  private items: BillSubscription[] = []

  async findAll(): Promise<BillSubscription[]> {
    return structuredClone([...this.items].sort((a, b) => a.dueDay - b.dueDay))
  }

  async findById(id: string): Promise<BillSubscription | null> {
    const found = this.items.find((b) => b.id === id)
    return found ? structuredClone(found) : null
  }

  async create(input: CreateBillInput): Promise<BillSubscription> {
    const now = new Date().toISOString()
    const created: BillSubscription = { ...input, id: makeId('bill'), createdAt: now, updatedAt: now }
    this.items.push(created)
    return structuredClone(created)
  }

  async update(id: string, input: UpdateBillInput): Promise<BillSubscription> {
    const idx = this.items.findIndex((b) => b.id === id)
    if (idx === -1) throw new Error(`Bill not found: ${id}`)
    const updated: BillSubscription = { ...this.items[idx], ...input, updatedAt: new Date().toISOString() }
    this.items[idx] = updated
    return structuredClone(updated)
  }

  async delete(id: string): Promise<void> {
    this.items = this.items.filter((b) => b.id !== id)
  }
}

export class MemoryAllocationRepository implements IAllocationRepository {
  private items: AllocationEnvelope[] = []

  async findAll(): Promise<AllocationEnvelope[]> {
    return structuredClone(this.items)
  }

  async findById(id: string): Promise<AllocationEnvelope | null> {
    const found = this.items.find((a) => a.id === id)
    return found ? structuredClone(found) : null
  }

  async create(input: CreateAllocationInput): Promise<AllocationEnvelope> {
    const now = new Date().toISOString()
    const created: AllocationEnvelope = { ...input, id: makeId('alloc'), createdAt: now, updatedAt: now }
    this.items.push(created)
    return structuredClone(created)
  }

  async update(id: string, input: UpdateAllocationInput): Promise<AllocationEnvelope> {
    const idx = this.items.findIndex((a) => a.id === id)
    if (idx === -1) throw new Error(`Allocation not found: ${id}`)
    const updated: AllocationEnvelope = { ...this.items[idx], ...input, updatedAt: new Date().toISOString() }
    this.items[idx] = updated
    return structuredClone(updated)
  }

  async delete(id: string): Promise<void> {
    this.items = this.items.filter((a) => a.id !== id)
  }
}

export class MemoryWishlistRepository implements IWishlistRepository {
  private items: WishlistItem[] = []

  async findAll(): Promise<WishlistItem[]> {
    return structuredClone(this.items)
  }

  async findById(id: string): Promise<WishlistItem | null> {
    const found = this.items.find((w) => w.id === id)
    return found ? structuredClone(found) : null
  }

  async create(input: CreateWishlistInput): Promise<WishlistItem> {
    const now = new Date().toISOString()
    const created: WishlistItem = { ...input, id: makeId('wish'), createdAt: now, updatedAt: now }
    this.items.unshift(created)
    return structuredClone(created)
  }

  async update(id: string, input: UpdateWishlistInput): Promise<WishlistItem> {
    const idx = this.items.findIndex((w) => w.id === id)
    if (idx === -1) throw new Error(`Wishlist not found: ${id}`)
    const updated: WishlistItem = { ...this.items[idx], ...input, updatedAt: new Date().toISOString() }
    this.items[idx] = updated
    return structuredClone(updated)
  }

  async delete(id: string): Promise<void> {
    this.items = this.items.filter((w) => w.id !== id)
  }
}
