import { create } from 'zustand'
import type {
  Account,
  AllocationEnvelope,
  BillSubscription,
  Budget,
  DebtRecord,
  FinancialGoal,
  PaymentMethod,
  Transaction,
  TransactionCategory,
  WishlistItem,
} from '@/domain/models'
import { services } from '@/infrastructure/container'
import { getCurrentMonthKey } from '@/lib/formatters'
import type {
  ContributeGoalPayload,
  RecordDebtPaymentPayload,
  RecordTransactionPayload,
  SaveAccountPayload,
  SaveAllocationPayload,
  SaveBillPayload,
  SaveBudgetPayload,
  SaveCategoryPayload,
  SaveDebtPayload,
  SaveGoalPayload,
  SaveWishlistPayload,
} from '@/services/finance.service'
import { useDashboardStore } from './dashboard.store'

interface FinanceState {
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
  selectedMonth: string
  hasLoaded: boolean
  isLoading: boolean
  error: string | null

  loadFinance: (month?: string) => Promise<void>
  setSelectedMonth: (month: string) => Promise<void>
  clearError: () => void

  createTransaction: (payload: RecordTransactionPayload) => Promise<void>
  updateTransaction: (id: string, payload: RecordTransactionPayload) => Promise<void>
  deleteTransaction: (id: string) => Promise<void>
  logRecurringOccurrence: (templateId: string) => Promise<void>

  createAccount: (payload: SaveAccountPayload) => Promise<void>
  updateAccount: (id: string, payload: SaveAccountPayload) => Promise<void>
  toggleArchiveAccount: (id: string) => Promise<void>
  deleteAccount: (id: string) => Promise<void>

  saveBudget: (payload: SaveBudgetPayload) => Promise<void>
  updateBudgetLimit: (id: string, limitAmount: number) => Promise<void>
  deleteBudget: (id: string) => Promise<void>

  createGoal: (payload: SaveGoalPayload) => Promise<void>
  updateGoal: (id: string, payload: SaveGoalPayload) => Promise<void>
  contributeToGoal: (payload: ContributeGoalPayload) => Promise<void>
  deleteGoal: (id: string) => Promise<void>

  createCategory: (payload: SaveCategoryPayload) => Promise<TransactionCategory>
  updateCategory: (id: string, payload: SaveCategoryPayload) => Promise<void>
  deleteCategory: (id: string) => Promise<void>

  createDebt: (payload: SaveDebtPayload) => Promise<void>
  updateDebt: (id: string, payload: SaveDebtPayload) => Promise<void>
  recordDebtPayment: (payload: RecordDebtPaymentPayload) => Promise<void>
  deleteDebt: (id: string) => Promise<void>

  createBill: (payload: SaveBillPayload) => Promise<void>
  updateBill: (id: string, payload: SaveBillPayload) => Promise<void>
  payBillForMonth: (billId: string, monthKey: string) => Promise<void>
  unmarkBillPaid: (billId: string) => Promise<void>
  deleteBill: (id: string) => Promise<void>

  setMonthlyIncomeTarget: (amount: number) => Promise<void>
  createAllocation: (payload: SaveAllocationPayload) => Promise<void>
  updateAllocation: (id: string, payload: SaveAllocationPayload) => Promise<void>
  deleteAllocation: (id: string) => Promise<void>
  applyAllocationPreset: (items: SaveAllocationPayload[]) => Promise<void>

  createWishlistItem: (payload: SaveWishlistPayload) => Promise<void>
  updateWishlistItem: (id: string, payload: SaveWishlistPayload) => Promise<void>
  markWishlistReady: (id: string) => Promise<void>
  markWishlistPurchased: (
    id: string,
    opts?: { recordAsExpense?: boolean; paymentMethod?: PaymentMethod },
  ) => Promise<void>
  deleteWishlistItem: (id: string) => Promise<void>
}

async function syncAllViews(loadFinance: (month?: string) => Promise<void>, month: string) {
  await Promise.all([loadFinance(month), useDashboardStore.getState().loadDashboard()])
}

export const useFinanceStore = create<FinanceState>((set, get) => ({
  accounts: [],
  categories: [],
  transactions: [],
  budgets: [],
  goals: [],
  debts: [],
  bills: [],
  allocations: [],
  wishlist: [],
  monthlyIncomeTarget: 0,
  selectedMonth: getCurrentMonthKey(),
  hasLoaded: false,
  isLoading: false,
  error: null,

  clearError: () => set({ error: null }),

  loadFinance: async (month) => {
    const targetMonth = month ?? get().selectedMonth
    set({ isLoading: true, error: null })
    try {
      const bundle = await services.finance.getFinanceBundle(targetMonth)
      set({
        accounts: bundle.accounts,
        categories: bundle.categories,
        transactions: bundle.transactions,
        budgets: bundle.budgets,
        goals: bundle.goals,
        debts: bundle.debts,
        bills: bundle.bills,
        allocations: bundle.allocations,
        wishlist: bundle.wishlist,
        monthlyIncomeTarget: bundle.monthlyIncomeTarget,
        selectedMonth: targetMonth,
        hasLoaded: true,
        isLoading: false,
      })
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Gagal memuat data keuangan.',
        isLoading: false,
      })
    }
  },

  setSelectedMonth: async (month) => {
    set({ selectedMonth: month })
    await get().loadFinance(month)
  },

  createTransaction: async (payload) => {
    set({ error: null })
    await services.finance.recordTransaction(payload)
    await syncAllViews(get().loadFinance, get().selectedMonth)
  },

  updateTransaction: async (id, payload) => {
    set({ error: null })
    await services.finance.updateTransaction(id, payload)
    await syncAllViews(get().loadFinance, get().selectedMonth)
  },

  deleteTransaction: async (id) => {
    set({ error: null })
    await services.finance.deleteTransaction(id)
    await syncAllViews(get().loadFinance, get().selectedMonth)
  },

  logRecurringOccurrence: async (templateId) => {
    set({ error: null })
    await services.finance.logRecurringOccurrence(templateId)
    await syncAllViews(get().loadFinance, get().selectedMonth)
  },

  createAccount: async (payload) => {
    set({ error: null })
    await services.finance.createAccount(payload)
    await syncAllViews(get().loadFinance, get().selectedMonth)
  },

  updateAccount: async (id, payload) => {
    set({ error: null })
    await services.finance.updateAccount(id, payload)
    await syncAllViews(get().loadFinance, get().selectedMonth)
  },

  toggleArchiveAccount: async (id) => {
    set({ error: null })
    await services.finance.toggleArchiveAccount(id)
    await syncAllViews(get().loadFinance, get().selectedMonth)
  },

  deleteAccount: async (id) => {
    set({ error: null })
    try {
      await services.finance.deleteAccount(id)
      await syncAllViews(get().loadFinance, get().selectedMonth)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal menghapus akun.'
      set({ error: message })
      throw err
    }
  },

  saveBudget: async (payload) => {
    set({ error: null })
    await services.finance.saveBudget(payload)
    await syncAllViews(get().loadFinance, get().selectedMonth)
  },

  updateBudgetLimit: async (id, limitAmount) => {
    set({ error: null })
    await services.finance.updateBudgetLimit(id, limitAmount)
    await syncAllViews(get().loadFinance, get().selectedMonth)
  },

  deleteBudget: async (id) => {
    set({ error: null })
    await services.finance.deleteBudget(id)
    await syncAllViews(get().loadFinance, get().selectedMonth)
  },

  createGoal: async (payload) => {
    set({ error: null })
    await services.finance.createGoal(payload)
    await syncAllViews(get().loadFinance, get().selectedMonth)
  },

  updateGoal: async (id, payload) => {
    set({ error: null })
    await services.finance.updateGoal(id, payload)
    await syncAllViews(get().loadFinance, get().selectedMonth)
  },

  contributeToGoal: async (payload) => {
    set({ error: null })
    await services.finance.contributeToGoal(payload)
    await syncAllViews(get().loadFinance, get().selectedMonth)
  },

  deleteGoal: async (id) => {
    set({ error: null })
    await services.finance.deleteGoal(id)
    await syncAllViews(get().loadFinance, get().selectedMonth)
  },

  createCategory: async (payload) => {
    set({ error: null })
    const created = await services.finance.createCategory(payload)
    await syncAllViews(get().loadFinance, get().selectedMonth)
    return created
  },

  updateCategory: async (id, payload) => {
    set({ error: null })
    await services.finance.updateCategory(id, payload)
    await syncAllViews(get().loadFinance, get().selectedMonth)
  },

  deleteCategory: async (id) => {
    set({ error: null })
    await services.finance.deleteCategory(id)
    await syncAllViews(get().loadFinance, get().selectedMonth)
  },

  createDebt: async (payload) => {
    set({ error: null })
    await services.finance.createDebt(payload)
    await syncAllViews(get().loadFinance, get().selectedMonth)
  },

  updateDebt: async (id, payload) => {
    set({ error: null })
    await services.finance.updateDebt(id, payload)
    await syncAllViews(get().loadFinance, get().selectedMonth)
  },

  recordDebtPayment: async (payload) => {
    set({ error: null })
    await services.finance.recordDebtPayment(payload)
    await syncAllViews(get().loadFinance, get().selectedMonth)
  },

  deleteDebt: async (id) => {
    set({ error: null })
    await services.finance.deleteDebt(id)
    await syncAllViews(get().loadFinance, get().selectedMonth)
  },

  createBill: async (payload) => {
    set({ error: null })
    await services.finance.createBill(payload)
    await syncAllViews(get().loadFinance, get().selectedMonth)
  },

  updateBill: async (id, payload) => {
    set({ error: null })
    await services.finance.updateBill(id, payload)
    await syncAllViews(get().loadFinance, get().selectedMonth)
  },

  payBillForMonth: async (billId, monthKey) => {
    set({ error: null })
    await services.finance.payBillForMonth(billId, monthKey)
    await syncAllViews(get().loadFinance, get().selectedMonth)
  },

  unmarkBillPaid: async (billId) => {
    set({ error: null })
    await services.finance.unmarkBillPaid(billId)
    await syncAllViews(get().loadFinance, get().selectedMonth)
  },

  deleteBill: async (id) => {
    set({ error: null })
    await services.finance.deleteBill(id)
    await syncAllViews(get().loadFinance, get().selectedMonth)
  },

  setMonthlyIncomeTarget: async (amount) => {
    set({ error: null })
    await services.finance.setMonthlyIncomeTarget(amount)
    set({ monthlyIncomeTarget: Math.max(0, Math.round(amount)) })
  },

  createAllocation: async (payload) => {
    set({ error: null })
    await services.finance.createAllocation(payload)
    await get().loadFinance(get().selectedMonth)
  },

  updateAllocation: async (id, payload) => {
    set({ error: null })
    await services.finance.updateAllocation(id, payload)
    await get().loadFinance(get().selectedMonth)
  },

  deleteAllocation: async (id) => {
    set({ error: null })
    await services.finance.deleteAllocation(id)
    await get().loadFinance(get().selectedMonth)
  },

  applyAllocationPreset: async (items) => {
    set({ error: null })
    await services.finance.applyAllocationPreset(items)
    await get().loadFinance(get().selectedMonth)
  },

  createWishlistItem: async (payload) => {
    set({ error: null })
    await services.finance.createWishlistItem(payload)
    await get().loadFinance(get().selectedMonth)
  },

  updateWishlistItem: async (id, payload) => {
    set({ error: null })
    await services.finance.updateWishlistItem(id, payload)
    await get().loadFinance(get().selectedMonth)
  },

  markWishlistReady: async (id) => {
    set({ error: null })
    await services.finance.markWishlistReady(id)
    await get().loadFinance(get().selectedMonth)
  },

  markWishlistPurchased: async (id, opts) => {
    set({ error: null })
    await services.finance.markWishlistPurchased(id, opts)
    await syncAllViews(get().loadFinance, get().selectedMonth)
  },

  deleteWishlistItem: async (id) => {
    set({ error: null })
    await services.finance.deleteWishlistItem(id)
    await get().loadFinance(get().selectedMonth)
  },
}))
