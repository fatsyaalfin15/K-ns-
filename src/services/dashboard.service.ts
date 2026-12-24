import type {
  Account,
  Budget,
  CashflowPoint,
  FinancialGoal,
  Habit,
  Task,
  Transaction,
  UserProfile,
} from '@/domain/models'
import { calculateHabitStreaks, toLocalDateKey } from '@/domain/utils/streak'
import type { RepositoryRegistry } from '@/infrastructure/storage/types'

export interface DashboardKpiSummary {
  totalBalance: number
  monthlyIncome: number
  monthlyExpense: number
  netSavings: number
  savingsRate: number
  incomeDeltaPct: number
  expenseDeltaPct: number
  savingsDeltaPct: number
  totalTransactionsCount: number
}

export interface DashboardSnapshot {
  profile: UserProfile
  kpi: DashboardKpiSummary
  accounts: Account[]
  cashflow: CashflowPoint[]
  recentTransactions: Transaction[]
  todayTasks: Task[]
  habits: Habit[]
  budgets: Budget[]
  financialGoals: FinancialGoal[]
  todayDate: string
}

function getLocalIsoDate(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function calcPercentChange(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 100 : 0
  return ((current - previous) / Math.abs(previous)) * 100
}

/**
 * Pure business logic service for the Dashboard view.
 * Depends exclusively on Repository interfaces (storage-agnostic).
 */
export class DashboardService {
  private readonly repos: RepositoryRegistry

  constructor(repos: RepositoryRegistry) {
    this.repos = repos
  }

  async getSnapshot(cashflowMonths = 6): Promise<DashboardSnapshot> {
    const todayDate = getLocalIsoDate()

    const [
      settings,
      accounts,
      cashflow,
      allTransactions,
      allTasks,
      habits,
      budgets,
      financialGoals,
    ] = await Promise.all([
      this.repos.settings.get(),
      this.repos.accounts.findActive(),
      this.repos.transactions.getMonthlyCashflow(cashflowMonths),
      this.repos.transactions.findAll(),
      this.repos.tasks.findAll(),
      this.repos.habits.findAll(),
      this.repos.budgets.findAll(),
      this.repos.financialGoals.findAll(),
    ])

    const recentTransactions = allTransactions.slice(0, 7)
    const totalBalance = allTransactions.reduce((sum, tx) => {
      if (tx.type === 'income') return sum + tx.amount
      if (tx.type === 'expense') return sum - tx.amount
      return sum
    }, 0)
    const latestMonth = cashflow[cashflow.length - 1]
    const prevMonth = cashflow[cashflow.length - 2]

    const monthlyIncome = latestMonth?.income ?? 0
    const monthlyExpense = latestMonth?.expense ?? 0
    const netSavings = monthlyIncome - monthlyExpense
    const savingsRate = monthlyIncome > 0 ? (netSavings / monthlyIncome) * 100 : 0

    const incomeDeltaPct = prevMonth
      ? calcPercentChange(monthlyIncome, prevMonth.income)
      : 0
    const expenseDeltaPct = prevMonth
      ? calcPercentChange(monthlyExpense, prevMonth.expense)
      : 0
    const savingsDeltaPct = prevMonth
      ? calcPercentChange(netSavings, prevMonth.savings)
      : 0

    const todayTasks = allTasks.filter((t) => !t.dueDate || t.dueDate === todayDate)
    const normalizedHabits = habits.map((h) => {
      const streaks = calculateHabitStreaks(h.completedDates, todayDate)
      return {
        ...h,
        currentStreak: streaks.currentStreak,
        bestStreak: Math.max(h.bestStreak, streaks.bestStreak),
      }
    })

    return {
      profile: settings.profile,
      kpi: {
        totalBalance,
        monthlyIncome,
        monthlyExpense,
        netSavings,
        savingsRate,
        incomeDeltaPct,
        expenseDeltaPct,
        savingsDeltaPct,
        totalTransactionsCount: allTransactions.length,
      },
      accounts,
      cashflow,
      recentTransactions,
      todayTasks,
      habits: normalizedHabits,
      budgets,
      financialGoals,
      todayDate,
    }
  }

  async toggleTaskCompletion(taskId: string): Promise<Task> {
    return this.repos.tasks.toggleComplete(taskId)
  }

  async toggleHabitToday(habitId: string): Promise<Habit> {
    return this.repos.habits.toggleDate(habitId, toLocalDateKey())
  }
}
