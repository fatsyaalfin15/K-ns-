import type { Budget, CashflowPoint, TaskPriority, TaskStatus } from '@/domain/models'
import { calculateHabitStreaks, toLocalDateKey } from '@/domain/utils/streak'
import type { RepositoryRegistry } from '@/infrastructure/storage/types'

export type AnalyticsRangeMonths = 3 | 6 | 12

export interface CategoryExpenseItem {
  categoryId: string
  categoryName: string
  amount: number
  percentage: number
  count: number
}

export interface MonthlyTrendPoint extends CashflowPoint {
  savingsRate: number
}

export interface BudgetPerformanceItem {
  id: string
  categoryId: string
  categoryName: string
  limitAmount: number
  spentAmount: number
  variance: number
  utilizationPct: number
  status: 'safe' | 'warning' | 'over'
}

export interface FinancialAnalyticsReport {
  rangeMonths: AnalyticsRangeMonths
  selectedMonth: string
  totalIncome: number
  totalExpense: number
  netCashflow: number
  avgMonthlyExpense: number
  avgSavingsRate: number
  monthlyTrend: MonthlyTrendPoint[]
  categoryDistribution: CategoryExpenseItem[]
  budgetMonthSummary: {
    totalLimit: number
    totalSpent: number
    remaining: number
    adherencePct: number
    onTrackCount: number
    totalCount: number
    items: BudgetPerformanceItem[]
  }
}

export interface DailyHabitTrendPoint {
  dateKey: string
  label: string
  completed: number
  total: number
  rate: number
}

export interface HabitPerformanceRow {
  id: string
  title: string
  category: string
  currentStreak: number
  bestStreak: number
  consistency14d: number
  completed14d: number
}

export interface ProductivityAnalyticsReport {
  totalTasks: number
  completedTasks: number
  inProgressTasks: number
  todoTasks: number
  overdueTasks: number
  taskCompletionRate: number
  tasksByStatus: { status: TaskStatus; label: string; count: number; pct: number }[]
  tasksByPriority: { priority: TaskPriority; label: string; count: number; pct: number }[]
  totalHabits: number
  habitConsistency14d: number
  topCurrentStreak: number
  bestHistoricalStreak: number
  dailyHabitTrend: DailyHabitTrendPoint[]
  habitRanking: HabitPerformanceRow[]
  personalGoalsSummary: {
    total: number
    completed: number
    avgProgress: number
    completedMilestones: number
    totalMilestones: number
  }
}

export interface AnalyticsSnapshot {
  financial: FinancialAnalyticsReport
  productivity: ProductivityAnalyticsReport
}

function toYearMonth(isoDate: string): string {
  const d = new Date(isoDate)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

function addDays(dateKey: string, delta: number): string {
  const [y, m, d] = dateKey.split('-').map(Number)
  return toLocalDateKey(new Date(y, m - 1, d + delta))
}

function formatShortDayLabel(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number)
  return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short' }).format(
    new Date(y, m - 1, d),
  )
}

/**
 * Pure business logic service for Financial & Productivity Analytics.
 * Depends solely on Repository interfaces (storage-agnostic).
 */
export class AnalyticsService {
  private readonly repos: RepositoryRegistry

  constructor(repos: RepositoryRegistry) {
    this.repos = repos
  }

  async getSnapshot(
    rangeMonths: AnalyticsRangeMonths,
    selectedMonth: string,
  ): Promise<AnalyticsSnapshot> {
    const todayKey = toLocalDateKey()

    const [
      cashflow,
      allTransactions,
      monthBudgets,
      tasks,
      habits,
      personalGoals,
    ] = await Promise.all([
      this.repos.transactions.getMonthlyCashflow(rangeMonths),
      this.repos.transactions.findAll(),
      this.repos.budgets.findByMonth(selectedMonth),
      this.repos.tasks.findAll(),
      this.repos.habits.findAll(),
      this.repos.personalGoals.findAll(),
    ])

    // 1. Financial trend & totals over selected range
    const validMonths = new Set(cashflow.map((c) => c.month))
    const monthlyTrend: MonthlyTrendPoint[] = cashflow.map((point) => ({
      ...point,
      savingsRate:
        point.income > 0
          ? Math.round(((point.income - point.expense) / point.income) * 1000) / 10
          : 0,
    }))

    const totalIncome = monthlyTrend.reduce((s, p) => s + p.income, 0)
    const totalExpense = monthlyTrend.reduce((s, p) => s + p.expense, 0)
    const netCashflow = totalIncome - totalExpense
    const avgMonthlyExpense =
      monthlyTrend.length > 0 ? Math.round(totalExpense / monthlyTrend.length) : 0
    const avgSavingsRate =
      totalIncome > 0
        ? Math.round((netCashflow / totalIncome) * 1000) / 10
        : 0

    // 2. Category expense distribution across selected range
    const rangeExpenses = allTransactions.filter(
      (tx) => tx.type === 'expense' && validMonths.has(toYearMonth(tx.date)),
    )
    const categoryTotals = new Map<
      string,
      { categoryName: string; amount: number; count: number }
    >()
    for (const tx of rangeExpenses) {
      const existing = categoryTotals.get(tx.categoryId)
      if (existing) {
        existing.amount += tx.amount
        existing.count += 1
      } else {
        categoryTotals.set(tx.categoryId, {
          categoryName: tx.categoryName,
          amount: tx.amount,
          count: 1,
        })
      }
    }

    const totalRangeExpense = rangeExpenses.reduce((s, tx) => s + tx.amount, 0)
    const categoryDistribution: CategoryExpenseItem[] = Array.from(
      categoryTotals.entries(),
    )
      .map(([categoryId, data]) => ({
        categoryId,
        categoryName: data.categoryName,
        amount: data.amount,
        count: data.count,
        percentage:
          totalRangeExpense > 0
            ? Math.round((data.amount / totalRangeExpense) * 1000) / 10
            : 0,
      }))
      .sort((a, b) => b.amount - a.amount)

    // 3. Budget performance for selectedMonth
    const monthExpenses = allTransactions.filter(
      (tx) => tx.type === 'expense' && toYearMonth(tx.date) === selectedMonth,
    )
    const spentByCat = new Map<string, number>()
    for (const tx of monthExpenses) {
      spentByCat.set(tx.categoryId, (spentByCat.get(tx.categoryId) ?? 0) + tx.amount)
    }

    const budgetItems: BudgetPerformanceItem[] = monthBudgets
      .map((b: Budget) => {
        const spentAmount = spentByCat.get(b.categoryId) ?? 0
        const utilizationPct =
          b.limitAmount > 0 ? Math.round((spentAmount / b.limitAmount) * 100) : 0
        const status: BudgetPerformanceItem['status'] =
          utilizationPct > 100 ? 'over' : utilizationPct >= 80 ? 'warning' : 'safe'
        return {
          id: b.id,
          categoryId: b.categoryId,
          categoryName: b.categoryName,
          limitAmount: b.limitAmount,
          spentAmount,
          variance: b.limitAmount - spentAmount,
          utilizationPct,
          status,
        }
      })
      .sort((a, b) => b.utilizationPct - a.utilizationPct)

    const budgetTotalLimit = budgetItems.reduce((s, b) => s + b.limitAmount, 0)
    const budgetTotalSpent = budgetItems.reduce((s, b) => s + b.spentAmount, 0)
    const onTrackCount = budgetItems.filter((b) => b.status !== 'over').length
    const adherencePct =
      budgetItems.length > 0
        ? Math.round((onTrackCount / budgetItems.length) * 100)
        : 100

    // 4. Productivity: Tasks breakdown
    const totalTasks = tasks.length
    const completedTasks = tasks.filter((t) => t.status === 'done').length
    const inProgressTasks = tasks.filter((t) => t.status === 'in_progress').length
    const todoTasks = tasks.filter((t) => t.status === 'todo').length
    const overdueTasks = tasks.filter(
      (t) => t.status !== 'done' && Boolean(t.dueDate && t.dueDate < todayKey),
    ).length
    const taskCompletionRate =
      totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

    const pctOf = (count: number, total: number) =>
      total > 0 ? Math.round((count / total) * 100) : 0

    const tasksByStatus: ProductivityAnalyticsReport['tasksByStatus'] = [
      {
        status: 'done',
        label: 'Selesai',
        count: completedTasks,
        pct: pctOf(completedTasks, totalTasks),
      },
      {
        status: 'in_progress',
        label: 'Berjalan',
        count: inProgressTasks,
        pct: pctOf(inProgressTasks, totalTasks),
      },
      {
        status: 'todo',
        label: 'Belum Dimulai',
        count: todoTasks,
        pct: pctOf(todoTasks, totalTasks),
      },
    ]

    const priorityDefs: { priority: TaskPriority; label: string }[] = [
      { priority: 'urgent', label: 'Mendesak' },
      { priority: 'high', label: 'Tinggi' },
      { priority: 'medium', label: 'Sedang' },
      { priority: 'low', label: 'Rendah' },
    ]
    const tasksByPriority = priorityDefs.map((def) => {
      const count = tasks.filter((t) => t.priority === def.priority).length
      return {
        priority: def.priority,
        label: def.label,
        count,
        pct: pctOf(count, totalTasks),
      }
    })

    // 5. Productivity: Habits 14-day trend & ranking
    const last14Keys: string[] = []
    for (let i = 13; i >= 0; i -= 1) {
      last14Keys.push(addDays(todayKey, -i))
    }

    const totalHabits = habits.length
    const dailyHabitTrend: DailyHabitTrendPoint[] = last14Keys.map((dateKey) => {
      const completed = habits.filter((h) => h.completedDates.includes(dateKey)).length
      return {
        dateKey,
        label: formatShortDayLabel(dateKey),
        completed,
        total: totalHabits,
        rate: totalHabits > 0 ? Math.round((completed / totalHabits) * 100) : 0,
      }
    })

    let totalHabitSlots = totalHabits * last14Keys.length
    let filledHabitSlots = 0
    const habitRanking: HabitPerformanceRow[] = habits
      .map((h) => {
        const set = new Set(h.completedDates)
        const completed14d = last14Keys.filter((k) => set.has(k)).length
        filledHabitSlots += completed14d
        const streaks = calculateHabitStreaks(h.completedDates, todayKey)
        return {
          id: h.id,
          title: h.title,
          category: h.category,
          currentStreak: streaks.currentStreak,
          bestStreak: Math.max(h.bestStreak, streaks.bestStreak),
          completed14d,
          consistency14d: Math.round((completed14d / last14Keys.length) * 100),
        }
      })
      .sort((a, b) => b.currentStreak - a.currentStreak || b.consistency14d - a.consistency14d)

    if (totalHabitSlots === 0) totalHabitSlots = 1
    const habitConsistency14d =
      totalHabits > 0 ? Math.round((filledHabitSlots / totalHabitSlots) * 100) : 0
    const topCurrentStreak = habitRanking.reduce(
      (max, h) => Math.max(max, h.currentStreak),
      0,
    )
    const bestHistoricalStreak = habitRanking.reduce(
      (max, h) => Math.max(max, h.bestStreak),
      0,
    )

    // 6. Personal Goals summary
    const allMilestones = personalGoals.flatMap((g) => g.milestones)
    const personalGoalsSummary = {
      total: personalGoals.length,
      completed: personalGoals.filter((g) => g.progress >= 100).length,
      avgProgress:
        personalGoals.length > 0
          ? Math.round(
              personalGoals.reduce((s, g) => s + g.progress, 0) / personalGoals.length,
            )
          : 0,
      completedMilestones: allMilestones.filter((m) => m.isCompleted).length,
      totalMilestones: allMilestones.length,
    }

    return {
      financial: {
        rangeMonths,
        selectedMonth,
        totalIncome,
        totalExpense,
        netCashflow,
        avgMonthlyExpense,
        avgSavingsRate,
        monthlyTrend,
        categoryDistribution,
        budgetMonthSummary: {
          totalLimit: budgetTotalLimit,
          totalSpent: budgetTotalSpent,
          remaining: budgetTotalLimit - budgetTotalSpent,
          adherencePct,
          onTrackCount,
          totalCount: budgetItems.length,
          items: budgetItems,
        },
      },
      productivity: {
        totalTasks,
        completedTasks,
        inProgressTasks,
        todoTasks,
        overdueTasks,
        taskCompletionRate,
        tasksByStatus,
        tasksByPriority,
        totalHabits,
        habitConsistency14d,
        topCurrentStreak,
        bestHistoricalStreak,
        dailyHabitTrend,
        habitRanking,
        personalGoalsSummary,
      },
    }
  }
}
