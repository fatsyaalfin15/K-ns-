import type {
  Account,
  AccountType,
  AllocationEnvelope,
  BillCycle,
  BillSubscription,
  Budget,
  CategoryColorKey,
  DebtDirection,
  DebtRecord,
  FinancialGoal,
  PaymentMethod,
  RecurringInterval,
  Transaction,
  TransactionAttachment,
  TransactionCategory,
  TransactionFilter,
  TransactionType,
  WishlistItem,
  WishlistPriority,
} from '@/domain/models'
import type { RepositoryRegistry } from '@/infrastructure/storage/types'

export interface RecordTransactionPayload {
  type: TransactionType
  title: string
  amount: number
  accountId?: string
  toAccountId?: string
  categoryId: string
  paymentMethod: PaymentMethod
  date: string
  notes?: string
  isRecurring: boolean
  recurringInterval?: RecurringInterval
  attachments?: TransactionAttachment[]
}

export interface SaveAccountPayload {
  name: string
  type: AccountType
  balance: number
  institution?: string
}

export interface SaveBudgetPayload {
  categoryId: string
  month: string // YYYY-MM
  limitAmount: number
}

export interface SaveGoalPayload {
  title: string
  targetAmount: number
  currentAmount: number
  deadline: string
  status: FinancialGoal['status']
}

export interface ContributeGoalPayload {
  goalId: string
  amount: number
  sourceAccountId?: string
}

export interface SaveCategoryPayload {
  name: string
  type: 'income' | 'expense'
  icon: string
  color: CategoryColorKey
}

export interface SaveDebtPayload {
  direction: DebtDirection
  personName: string
  title: string
  totalAmount: number
  paidAmount: number
  dueDate?: string
  notes?: string
}

export interface RecordDebtPaymentPayload {
  debtId: string
  amount: number
  accountId?: string
}

export interface SaveBillPayload {
  title: string
  categoryId: string
  amount: number
  cycle: BillCycle
  dueDay: number
  paymentMethod: PaymentMethod
  notes?: string
}

export interface SaveAllocationPayload {
  name: string
  percentage: number
  color: CategoryColorKey
  note?: string
}

export interface SaveWishlistPayload {
  title: string
  estimatedPrice: number
  priority: WishlistPriority
  categoryId: string
  enableCoolOff: boolean
  notes?: string
}

export interface FinanceBundle {
  accounts: Account[]
  categories: TransactionCategory[]
  transactions: Transaction[]
  budgets: Budget[]
  goals: FinancialGoal[]
  debts: DebtRecord[]
  bills: BillSubscription[]
  allocations: AllocationEnvelope[]
  wishlist: WishlistItem[]
  monthlyIncomeTarget: number
}

function toYearMonth(isoDate: string): string {
  const d = new Date(isoDate)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

/**
 * Pure business logic service for Finance Management.
 * Depends strictly on Repository interfaces (never accesses IndexedDB directly).
 */
export class FinanceService {
  private readonly repos: RepositoryRegistry

  constructor(repos: RepositoryRegistry) {
    this.repos = repos
  }

  private async adjustAccountBalance(accountId: string, delta: number): Promise<void> {
    if (delta === 0) return
    const account = await this.repos.accounts.findById(accountId)
    if (!account) return
    await this.repos.accounts.update(accountId, {
      balance: account.balance + delta,
    })
  }

  private async applyTransactionEffect(
    tx: Pick<Transaction, 'type' | 'amount' | 'accountId' | 'toAccountId'>,
    multiplier: 1 | -1,
  ): Promise<void> {
    if (tx.type === 'income') {
      await this.adjustAccountBalance(tx.accountId, tx.amount * multiplier)
    } else if (tx.type === 'expense') {
      await this.adjustAccountBalance(tx.accountId, -tx.amount * multiplier)
    } else if (tx.type === 'transfer') {
      await this.adjustAccountBalance(tx.accountId, -tx.amount * multiplier)
      if (tx.toAccountId) {
        await this.adjustAccountBalance(tx.toAccountId, tx.amount * multiplier)
      }
    }
  }

  async getBudgetsWithUsage(month: string): Promise<Budget[]> {
    const [budgets, allTransactions] = await Promise.all([
      this.repos.budgets.findByMonth(month),
      this.repos.transactions.findByFilter({ month, type: 'expense' }),
    ])

    const spentByCategory = new Map<string, number>()
    for (const tx of allTransactions) {
      spentByCategory.set(
        tx.categoryId,
        (spentByCategory.get(tx.categoryId) ?? 0) + tx.amount,
      )
    }

    return budgets.map((b) => ({
      ...b,
      spentAmount: spentByCategory.get(b.categoryId) ?? 0,
    }))
  }

  async getFinanceBundle(month: string): Promise<FinanceBundle> {
    const [
      accounts,
      categories,
      transactions,
      budgets,
      goals,
      debts,
      bills,
      allocations,
      wishlist,
      settings,
    ] = await Promise.all([
      this.repos.accounts.findAll(),
      this.repos.categories.findAll(),
      this.repos.transactions.findAll(),
      this.getBudgetsWithUsage(month),
      this.repos.financialGoals.findAll(),
      this.repos.debts.findAll(),
      this.repos.bills.findAll(),
      this.repos.allocations.findAll(),
      this.repos.wishlist.findAll(),
      this.repos.settings.get(),
    ])

    return {
      accounts,
      categories,
      transactions,
      budgets,
      goals,
      debts,
      bills,
      allocations,
      wishlist,
      monthlyIncomeTarget: settings.preferences.monthlyIncomeTarget ?? 0,
    }
  }

  async queryTransactions(filter: TransactionFilter): Promise<Transaction[]> {
    return this.repos.transactions.findByFilter(filter)
  }

  async recordTransaction(payload: RecordTransactionPayload): Promise<Transaction> {
    if (payload.amount <= 0) {
      throw new Error('Nominal transaksi harus lebih besar dari 0.')
    }

    const account = payload.accountId
      ? await this.repos.accounts.findById(payload.accountId)
      : null
    const resolvedAccountId = account?.id ?? payload.accountId ?? 'wallet-main'
    const resolvedAccountName = account?.name ?? 'Kas Utama'

    const categories = await this.repos.categories.findAll()
    const category = categories.find((c) => c.id === payload.categoryId)
    const categoryId =
      payload.type === 'transfer' ? 'cat-transfer' : (category?.id ?? payload.categoryId)
    const categoryName =
      payload.type === 'transfer'
        ? 'Transfer'
        : (category?.name ?? 'Lainnya')

    const created = await this.repos.transactions.create({
      accountId: resolvedAccountId,
      accountName: resolvedAccountName,
      categoryId,
      categoryName,
      type: payload.type,
      amount: payload.amount,
      title: payload.title.trim(),
      notes: payload.notes?.trim() || undefined,
      paymentMethod: payload.paymentMethod,
      date: payload.date,
      isRecurring: payload.isRecurring,
      recurringInterval: payload.isRecurring
        ? (payload.recurringInterval ?? 'monthly')
        : undefined,
      attachments:
        payload.attachments && payload.attachments.length > 0
          ? payload.attachments
          : undefined,
    })

    if (account) {
      await this.applyTransactionEffect(created, 1)
    }
    return created
  }

  async updateTransaction(
    id: string,
    payload: RecordTransactionPayload,
  ): Promise<Transaction> {
    const existing = await this.repos.transactions.findById(id)
    if (!existing) throw new Error('Transaksi tidak ditemukan.')

    const targetAccountId = payload.accountId ?? existing.accountId
    const account = targetAccountId
      ? await this.repos.accounts.findById(targetAccountId)
      : null

    const categories = await this.repos.categories.findAll()
    const category = categories.find((c) => c.id === payload.categoryId)
    const categoryId =
      payload.type === 'transfer' ? 'cat-transfer' : (category?.id ?? payload.categoryId)
    const categoryName =
      payload.type === 'transfer'
        ? 'Transfer'
        : (category?.name ?? 'Lainnya')

    await this.applyTransactionEffect(existing, -1)

    const updated = await this.repos.transactions.update(id, {
      accountId: account?.id ?? existing.accountId ?? 'wallet-main',
      accountName: account?.name ?? existing.accountName ?? 'Kas Utama',
      categoryId,
      categoryName,
      type: payload.type,
      amount: payload.amount,
      title: payload.title.trim(),
      notes: payload.notes?.trim() || undefined,
      paymentMethod: payload.paymentMethod,
      date: payload.date,
      isRecurring: payload.isRecurring,
      recurringInterval: payload.isRecurring
        ? (payload.recurringInterval ?? 'monthly')
        : undefined,
      attachments:
        payload.attachments && payload.attachments.length > 0
          ? payload.attachments
          : undefined,
    })

    if (account) {
      await this.applyTransactionEffect(updated, 1)
    }
    return updated
  }

  async deleteTransaction(id: string): Promise<void> {
    const existing = await this.repos.transactions.findById(id)
    if (!existing) return
    await this.applyTransactionEffect(existing, -1)
    await this.repos.transactions.delete(id)
  }

  async logRecurringOccurrence(templateId: string): Promise<Transaction> {
    const template = await this.repos.transactions.findById(templateId)
    if (!template) throw new Error('Transaksi berulang tidak ditemukan.')

    return this.recordTransaction({
      type: template.type,
      title: template.title,
      amount: template.amount,
      accountId: template.accountId,
      toAccountId: template.toAccountId,
      categoryId: template.categoryId,
      paymentMethod: template.paymentMethod,
      date: new Date().toISOString(),
      notes: template.notes
        ? `${template.notes} (dicatat dari jadwal berulang)`
        : 'Dicatat dari jadwal berulang',
      isRecurring: false,
    })
  }

  async createAccount(payload: SaveAccountPayload): Promise<Account> {
    return this.repos.accounts.create({
      name: payload.name.trim(),
      type: payload.type,
      balance: payload.balance,
      currency: 'IDR',
      institution: payload.institution?.trim() || undefined,
      isArchived: false,
    })
  }

  async updateAccount(id: string, payload: SaveAccountPayload): Promise<Account> {
    const updated = await this.repos.accounts.update(id, {
      name: payload.name.trim(),
      type: payload.type,
      balance: payload.balance,
      institution: payload.institution?.trim() || undefined,
    })

    // Keep denormalized accountName fresh on related transactions
    const related = await this.repos.transactions.findByFilter({ accountId: id })
    await Promise.all(
      related.map((tx) => {
        const patch: Partial<Transaction> = {}
        if (tx.accountId === id) patch.accountName = updated.name
        if (tx.toAccountId === id) patch.toAccountName = updated.name
        return this.repos.transactions.update(tx.id, patch)
      }),
    )

    return updated
  }

  async toggleArchiveAccount(id: string): Promise<Account> {
    const existing = await this.repos.accounts.findById(id)
    if (!existing) throw new Error('Akun tidak ditemukan.')
    return this.repos.accounts.update(id, { isArchived: !existing.isArchived })
  }

  async deleteAccount(id: string): Promise<void> {
    const related = await this.repos.transactions.findByFilter({ accountId: id })
    if (related.length > 0) {
      throw new Error(
        `Akun masih memiliki ${related.length} riwayat transaksi. Arsipkan akun agar riwayat keuangan tetap akurat.`,
      )
    }
    await this.repos.accounts.delete(id)
  }

  async saveBudget(payload: SaveBudgetPayload): Promise<Budget> {
    if (payload.limitAmount <= 0) {
      throw new Error('Batas anggaran harus lebih besar dari 0.')
    }

    const [categories, monthBudgets] = await Promise.all([
      this.repos.categories.findAll(),
      this.repos.budgets.findByMonth(payload.month),
    ])

    const category = categories.find((c) => c.id === payload.categoryId)
    if (!category) throw new Error('Kategori pengeluaran tidak ditemukan.')

    const existing = monthBudgets.find((b) => b.categoryId === payload.categoryId)
    if (existing) {
      return this.repos.budgets.update(existing.id, {
        limitAmount: payload.limitAmount,
        categoryName: category.name,
      })
    }

    const expenses = await this.repos.transactions.findByFilter({
      month: payload.month,
      type: 'expense',
      categoryId: payload.categoryId,
    })
    const spentAmount = expenses.reduce((sum, tx) => sum + tx.amount, 0)

    return this.repos.budgets.create({
      categoryId: category.id,
      categoryName: category.name,
      month: payload.month,
      limitAmount: payload.limitAmount,
      spentAmount,
    })
  }

  async updateBudgetLimit(id: string, limitAmount: number): Promise<Budget> {
    if (limitAmount <= 0) {
      throw new Error('Batas anggaran harus lebih besar dari 0.')
    }
    return this.repos.budgets.update(id, { limitAmount })
  }

  async deleteBudget(id: string): Promise<void> {
    await this.repos.budgets.delete(id)
  }

  async createGoal(payload: SaveGoalPayload): Promise<FinancialGoal> {
    const computedStatus: FinancialGoal['status'] =
      payload.currentAmount >= payload.targetAmount ? 'completed' : payload.status
    return this.repos.financialGoals.create({
      title: payload.title.trim(),
      targetAmount: payload.targetAmount,
      currentAmount: payload.currentAmount,
      deadline: payload.deadline,
      status: computedStatus,
    })
  }

  async updateGoal(id: string, payload: SaveGoalPayload): Promise<FinancialGoal> {
    const computedStatus: FinancialGoal['status'] =
      payload.currentAmount >= payload.targetAmount ? 'completed' : payload.status
    return this.repos.financialGoals.update(id, {
      title: payload.title.trim(),
      targetAmount: payload.targetAmount,
      currentAmount: payload.currentAmount,
      deadline: payload.deadline,
      status: computedStatus,
    })
  }

  async contributeToGoal(payload: ContributeGoalPayload): Promise<FinancialGoal> {
    if (payload.amount <= 0) {
      throw new Error('Nominal setoran harus lebih besar dari 0.')
    }

    const goal = await this.repos.financialGoals.findById(payload.goalId)
    if (!goal) throw new Error('Target keuangan tidak ditemukan.')

    if (payload.sourceAccountId) {
      await this.adjustAccountBalance(payload.sourceAccountId, -payload.amount)
    }

    const nextAmount = goal.currentAmount + payload.amount
    const nextStatus: FinancialGoal['status'] =
      nextAmount >= goal.targetAmount ? 'completed' : goal.status

    return this.repos.financialGoals.update(goal.id, {
      currentAmount: nextAmount,
      status: nextStatus,
    })
  }

  async deleteGoal(id: string): Promise<void> {
    await this.repos.financialGoals.delete(id)
  }

  async createCategory(payload: SaveCategoryPayload): Promise<TransactionCategory> {
    const trimmed = payload.name.trim()
    if (trimmed.length < 2) {
      throw new Error('Nama kategori minimal 2 karakter.')
    }
    const existing = await this.repos.categories.findByType(payload.type)
    if (existing.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())) {
      throw new Error(`Kategori "${trimmed}" sudah ada.`)
    }
    return this.repos.categories.create({
      name: trimmed,
      type: payload.type,
      icon: payload.icon,
      color: payload.color,
    })
  }

  async updateCategory(
    id: string,
    payload: SaveCategoryPayload,
  ): Promise<TransactionCategory> {
    const trimmed = payload.name.trim()
    if (trimmed.length < 2) {
      throw new Error('Nama kategori minimal 2 karakter.')
    }
    const updated = await this.repos.categories.update(id, {
      name: trimmed,
      type: payload.type,
      icon: payload.icon,
      color: payload.color,
    })

    // Keep denormalized categoryName fresh across transactions and budgets
    const [relatedTx, allBudgets] = await Promise.all([
      this.repos.transactions.findByFilter({ categoryId: id }),
      this.repos.budgets.findAll(),
    ])
    const relatedBudgets = allBudgets.filter((b) => b.categoryId === id)

    await Promise.all([
      ...relatedTx.map((tx) =>
        this.repos.transactions.update(tx.id, { categoryName: updated.name }),
      ),
      ...relatedBudgets.map((b) =>
        this.repos.budgets.update(b.id, { categoryName: updated.name }),
      ),
    ])

    return updated
  }

  async deleteCategory(id: string): Promise<void> {
    const [relatedTx, allBudgets] = await Promise.all([
      this.repos.transactions.findByFilter({ categoryId: id }),
      this.repos.budgets.findAll(),
    ])
    const relatedBudgets = allBudgets.filter((b) => b.categoryId === id)

    if (relatedTx.length > 0 || relatedBudgets.length > 0) {
      throw new Error(
        `Kategori ini masih digunakan pada ${relatedTx.length} transaksi dan ${relatedBudgets.length} anggaran.`,
      )
    }
    await this.repos.categories.delete(id)
  }

  async createDebt(payload: SaveDebtPayload): Promise<DebtRecord> {
    const paid = Math.max(0, Math.min(payload.paidAmount, payload.totalAmount))
    const status =
      paid >= payload.totalAmount ? 'settled' : paid > 0 ? 'partial' : 'open'
    return this.repos.debts.create({
      direction: payload.direction,
      personName: payload.personName.trim(),
      title: payload.title.trim(),
      totalAmount: payload.totalAmount,
      paidAmount: paid,
      dueDate: payload.dueDate || undefined,
      status,
      notes: payload.notes?.trim() || undefined,
    })
  }

  async updateDebt(id: string, payload: SaveDebtPayload): Promise<DebtRecord> {
    const paid = Math.max(0, Math.min(payload.paidAmount, payload.totalAmount))
    const status =
      paid >= payload.totalAmount ? 'settled' : paid > 0 ? 'partial' : 'open'
    return this.repos.debts.update(id, {
      direction: payload.direction,
      personName: payload.personName.trim(),
      title: payload.title.trim(),
      totalAmount: payload.totalAmount,
      paidAmount: paid,
      dueDate: payload.dueDate || undefined,
      status,
      notes: payload.notes?.trim() || undefined,
    })
  }

  async recordDebtPayment(payload: RecordDebtPaymentPayload): Promise<DebtRecord> {
    if (payload.amount <= 0) {
      throw new Error('Nominal pembayaran harus lebih besar dari Rp 0.')
    }
    const existing = await this.repos.debts.findById(payload.debtId)
    if (!existing) throw new Error('Catatan utang/piutang tidak ditemukan.')

    const nextPaid = Math.min(existing.totalAmount, existing.paidAmount + payload.amount)
    const nextStatus =
      nextPaid >= existing.totalAmount ? 'settled' : nextPaid > 0 ? 'partial' : 'open'

    if (payload.accountId) {
      const delta = existing.direction === 'payable' ? -payload.amount : payload.amount
      await this.adjustAccountBalance(payload.accountId, delta)
    }

    return this.repos.debts.update(existing.id, {
      paidAmount: nextPaid,
      status: nextStatus,
    })
  }

  async deleteDebt(id: string): Promise<void> {
    await this.repos.debts.delete(id)
  }

  // --- Bills & Subscriptions ---
  async createBill(payload: SaveBillPayload): Promise<BillSubscription> {
    const categories = await this.repos.categories.findAll()
    const cat = categories.find((c) => c.id === payload.categoryId)
    return this.repos.bills.create({
      title: payload.title.trim(),
      categoryId: cat?.id ?? payload.categoryId,
      categoryName: cat?.name ?? 'Tagihan',
      amount: payload.amount,
      cycle: payload.cycle,
      dueDay: Math.max(1, Math.min(31, Math.round(payload.dueDay))),
      paymentMethod: payload.paymentMethod,
      notes: payload.notes?.trim() || undefined,
    })
  }

  async updateBill(id: string, payload: SaveBillPayload): Promise<BillSubscription> {
    const categories = await this.repos.categories.findAll()
    const cat = categories.find((c) => c.id === payload.categoryId)
    return this.repos.bills.update(id, {
      title: payload.title.trim(),
      categoryId: cat?.id ?? payload.categoryId,
      categoryName: cat?.name ?? 'Tagihan',
      amount: payload.amount,
      cycle: payload.cycle,
      dueDay: Math.max(1, Math.min(31, Math.round(payload.dueDay))),
      paymentMethod: payload.paymentMethod,
      notes: payload.notes?.trim() || undefined,
    })
  }

  async payBillForMonth(billId: string, monthKey: string): Promise<BillSubscription> {
    const bill = await this.repos.bills.findById(billId)
    if (!bill) throw new Error('Tagihan tidak ditemukan.')

    await this.recordTransaction({
      type: 'expense',
      title: bill.title,
      amount: bill.amount,
      categoryId: bill.categoryId,
      paymentMethod: bill.paymentMethod,
      date: new Date().toISOString(),
      notes: bill.notes
        ? `${bill.notes} (Tagihan periode ${monthKey})`
        : `Pembayaran tagihan rutin periode ${monthKey}`,
      isRecurring: false,
    })

    return this.repos.bills.update(bill.id, { lastPaidMonth: monthKey })
  }

  async unmarkBillPaid(billId: string): Promise<BillSubscription> {
    return this.repos.bills.update(billId, { lastPaidMonth: undefined })
  }

  async deleteBill(id: string): Promise<void> {
    await this.repos.bills.delete(id)
  }

  // --- Salary Allocations / Envelopes ---
  async setMonthlyIncomeTarget(amount: number): Promise<void> {
    const current = await this.repos.settings.get()
    await this.repos.settings.update({
      preferences: {
        ...current.preferences,
        monthlyIncomeTarget: Math.max(0, Math.round(amount)),
      },
    })
  }

  async createAllocation(payload: SaveAllocationPayload): Promise<AllocationEnvelope> {
    return this.repos.allocations.create({
      name: payload.name.trim(),
      percentage: Math.max(1, Math.min(100, Math.round(payload.percentage))),
      color: payload.color,
      note: payload.note?.trim() || undefined,
    })
  }

  async updateAllocation(
    id: string,
    payload: SaveAllocationPayload,
  ): Promise<AllocationEnvelope> {
    return this.repos.allocations.update(id, {
      name: payload.name.trim(),
      percentage: Math.max(1, Math.min(100, Math.round(payload.percentage))),
      color: payload.color,
      note: payload.note?.trim() || undefined,
    })
  }

  async deleteAllocation(id: string): Promise<void> {
    await this.repos.allocations.delete(id)
  }

  async applyAllocationPreset(items: SaveAllocationPayload[]): Promise<void> {
    const existing = await this.repos.allocations.findAll()
    await Promise.all(existing.map((e) => this.repos.allocations.delete(e.id)))
    for (const item of items) {
      await this.createAllocation(item)
    }
  }

  // --- Wishlist & Anti-Impulsive Shopping Planner ---
  async createWishlistItem(payload: SaveWishlistPayload): Promise<WishlistItem> {
    const categories = await this.repos.categories.findAll()
    const cat = categories.find((c) => c.id === payload.categoryId)

    let coolOffUntil: string | undefined
    if (payload.enableCoolOff) {
      const d = new Date()
      d.setDate(d.getDate() + 2)
      const y = d.getFullYear()
      const m = String(d.getMonth() + 1).padStart(2, '0')
      const day = String(d.getDate()).padStart(2, '0')
      coolOffUntil = `${y}-${m}-${day}`
    }

    return this.repos.wishlist.create({
      title: payload.title.trim(),
      estimatedPrice: payload.estimatedPrice,
      priority: payload.priority,
      status: payload.enableCoolOff ? 'waiting' : 'ready',
      categoryId: cat?.id ?? payload.categoryId,
      categoryName: cat?.name ?? 'Kebutuhan Harian',
      coolOffUntil,
      notes: payload.notes?.trim() || undefined,
    })
  }

  async updateWishlistItem(
    id: string,
    payload: SaveWishlistPayload,
  ): Promise<WishlistItem> {
    const existing = await this.repos.wishlist.findById(id)
    if (!existing) throw new Error('Wishlist tidak ditemukan.')
    const categories = await this.repos.categories.findAll()
    const cat = categories.find((c) => c.id === payload.categoryId)

    let coolOffUntil = existing.coolOffUntil
    let status = existing.status
    if (status !== 'purchased') {
      if (payload.enableCoolOff && !coolOffUntil) {
        const d = new Date()
        d.setDate(d.getDate() + 2)
        const y = d.getFullYear()
        const m = String(d.getMonth() + 1).padStart(2, '0')
        const day = String(d.getDate()).padStart(2, '0')
        coolOffUntil = `${y}-${m}-${day}`
        status = 'waiting'
      } else if (!payload.enableCoolOff) {
        coolOffUntil = undefined
        status = 'ready'
      }
    }

    return this.repos.wishlist.update(id, {
      title: payload.title.trim(),
      estimatedPrice: payload.estimatedPrice,
      priority: payload.priority,
      status,
      categoryId: cat?.id ?? payload.categoryId,
      categoryName: cat?.name ?? 'Kebutuhan Harian',
      coolOffUntil,
      notes: payload.notes?.trim() || undefined,
    })
  }

  async markWishlistReady(id: string): Promise<WishlistItem> {
    return this.repos.wishlist.update(id, {
      status: 'ready',
      coolOffUntil: undefined,
    })
  }

  async markWishlistPurchased(
    id: string,
    opts?: { recordAsExpense?: boolean; paymentMethod?: PaymentMethod },
  ): Promise<WishlistItem> {
    const item = await this.repos.wishlist.findById(id)
    if (!item) throw new Error('Wishlist tidak ditemukan.')

    if (opts?.recordAsExpense !== false) {
      await this.recordTransaction({
        type: 'expense',
        title: `Beli Wishlist: ${item.title}`,
        amount: item.estimatedPrice,
        categoryId: item.categoryId,
        paymentMethod: opts?.paymentMethod ?? 'qris',
        date: new Date().toISOString(),
        notes: item.notes,
        isRecurring: false,
      })
    }

    return this.repos.wishlist.update(id, {
      status: 'purchased',
      purchasedAt: new Date().toISOString(),
    })
  }

  async deleteWishlistItem(id: string): Promise<void> {
    await this.repos.wishlist.delete(id)
  }

  getMonthKey(isoDate: string): string {
    return toYearMonth(isoDate)
  }
}
