export type CurrencyCode = 'IDR'

export type AccountType = 'cash' | 'bank' | 'ewallet' | 'investment'

export type TransactionType = 'income' | 'expense' | 'transfer'

export type PaymentMethod =
  | 'cash'
  | 'bank_transfer'
  | 'debit_card'
  | 'credit_card'
  | 'qris'
  | 'ewallet'

export type RecurringInterval = 'daily' | 'weekly' | 'monthly' | 'yearly'

export interface Account {
  id: string
  name: string
  type: AccountType
  balance: number
  currency: CurrencyCode
  institution?: string
  isArchived: boolean
  createdAt: string
  updatedAt: string
}

export type CategoryColorKey =
  | 'emerald'
  | 'teal'
  | 'orange'
  | 'sky'
  | 'violet'
  | 'rose'
  | 'indigo'
  | 'amber'
  | 'blue'
  | 'slate'

export interface TransactionCategory {
  id: string
  name: string
  type: 'income' | 'expense'
  icon: string
  color?: CategoryColorKey
}

export interface TransactionAttachment {
  id: string
  name: string
  mimeType: string
  size: number
  dataUrl: string
  uploadedAt: string
}

export interface Transaction {
  id: string
  accountId: string
  accountName: string
  toAccountId?: string
  toAccountName?: string
  categoryId: string
  categoryName: string
  type: TransactionType
  amount: number
  title: string
  notes?: string
  paymentMethod: PaymentMethod
  date: string
  isRecurring: boolean
  recurringInterval?: RecurringInterval
  attachments?: TransactionAttachment[]
  createdAt: string
  updatedAt: string
}

export interface Budget {
  id: string
  categoryId: string
  categoryName: string
  month: string // YYYY-MM
  limitAmount: number
  spentAmount: number
  createdAt: string
  updatedAt: string
}

export interface FinancialGoal {
  id: string
  title: string
  targetAmount: number
  currentAmount: number
  deadline: string
  status: 'active' | 'completed' | 'paused'
  createdAt: string
  updatedAt: string
}

export type DebtDirection = 'payable' | 'receivable'
export type DebtStatus = 'open' | 'partial' | 'settled'

export interface DebtRecord {
  id: string
  direction: DebtDirection // payable = saya berutang, receivable = orang lain berutang ke saya
  personName: string
  title: string
  totalAmount: number
  paidAmount: number
  dueDate?: string // YYYY-MM-DD
  status: DebtStatus
  notes?: string
  createdAt: string
  updatedAt: string
}

export type BillCycle = 'monthly' | 'yearly' | 'weekly'

export interface BillSubscription {
  id: string
  title: string
  categoryId: string
  categoryName: string
  amount: number
  cycle: BillCycle
  dueDay: number // 1 - 31
  paymentMethod: PaymentMethod
  lastPaidMonth?: string // YYYY-MM
  notes?: string
  createdAt: string
  updatedAt: string
}

export interface AllocationEnvelope {
  id: string
  name: string
  percentage: number
  color: CategoryColorKey
  note?: string
  createdAt: string
  updatedAt: string
}

export type WishlistPriority = 'high' | 'medium' | 'low'
export type WishlistStatus = 'waiting' | 'ready' | 'purchased'

export interface WishlistItem {
  id: string
  title: string
  estimatedPrice: number
  priority: WishlistPriority
  status: WishlistStatus
  categoryId: string
  categoryName: string
  coolOffUntil?: string // YYYY-MM-DD
  notes?: string
  purchasedAt?: string
  createdAt: string
  updatedAt: string
}

export interface CashflowPoint {
  month: string // YYYY-MM
  label: string
  income: number
  expense: number
  savings: number
}

export interface TransactionFilter {
  type?: TransactionType
  accountId?: string
  categoryId?: string
  search?: string
  month?: string // YYYY-MM
  isRecurring?: boolean
  startDate?: string
  endDate?: string
  limit?: number
}
