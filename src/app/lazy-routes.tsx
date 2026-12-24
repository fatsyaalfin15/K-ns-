import { lazy, type ReactNode, Suspense } from 'react'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

export const LazyTransactionsPage = lazy(() =>
  import('@/features/finance/transactions/TransactionsPage').then((m) => ({
    default: m.TransactionsPage,
  })),
)
export const LazyBillsPage = lazy(() =>
  import('@/features/finance/bills/BillsPage').then((m) => ({
    default: m.BillsPage,
  })),
)
export const LazyAllocationsPage = lazy(() =>
  import('@/features/finance/allocations/AllocationsPage').then((m) => ({
    default: m.AllocationsPage,
  })),
)
export const LazyBudgetsPage = lazy(() =>
  import('@/features/finance/budgets/BudgetsPage').then((m) => ({
    default: m.BudgetsPage,
  })),
)
export const LazyWishlistPage = lazy(() =>
  import('@/features/finance/wishlist/WishlistPage').then((m) => ({
    default: m.WishlistPage,
  })),
)
export const LazyGoalsPage = lazy(() =>
  import('@/features/finance/goals/GoalsPage').then((m) => ({
    default: m.GoalsPage,
  })),
)
export const LazyDebtsPage = lazy(() =>
  import('@/features/finance/debts/DebtsPage').then((m) => ({
    default: m.DebtsPage,
  })),
)
export const LazyCalculatorsPage = lazy(() =>
  import('@/features/finance/calculators/CalculatorsPage').then((m) => ({
    default: m.CalculatorsPage,
  })),
)
export const LazyTasksPage = lazy(() =>
  import('@/features/productivity/tasks/TasksPage').then((m) => ({
    default: m.TasksPage,
  })),
)
export const LazyCalendarPage = lazy(() =>
  import('@/features/productivity/calendar/CalendarPage').then((m) => ({
    default: m.CalendarPage,
  })),
)
export const LazyHabitsPage = lazy(() =>
  import('@/features/productivity/habits/HabitsPage').then((m) => ({
    default: m.HabitsPage,
  })),
)
export const LazyJournalPage = lazy(() =>
  import('@/features/productivity/journal/JournalPage').then((m) => ({
    default: m.JournalPage,
  })),
)
export const LazyAnalyticsPage = lazy(() =>
  import('@/features/analytics/AnalyticsPage').then((m) => ({
    default: m.AnalyticsPage,
  })),
)
export const LazySettingsPage = lazy(() =>
  import('@/features/settings/SettingsPage').then((m) => ({
    default: m.SettingsPage,
  })),
)
export const LazyLoginPage = lazy(() =>
  import('@/features/auth/LoginPage').then((m) => ({
    default: m.LoginPage,
  })),
)
export const LazyRegisterPage = lazy(() =>
  import('@/features/auth/RegisterPage').then((m) => ({
    default: m.RegisterPage,
  })),
)

function RouteFallback() {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Skeleton className="h-6 w-44" />
        <Skeleton className="h-3.5 w-72" />
      </div>
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        <Card className="p-5 space-y-2">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="h-6 w-32" />
        </Card>
        <Card className="p-5 space-y-2">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="h-6 w-32" />
        </Card>
        <Card className="p-5 space-y-2">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="h-6 w-32" />
        </Card>
      </div>
      <Card className="p-5">
        <Skeleton className="h-56 w-full" />
      </Card>
    </div>
  )
}

export function LazyRouteBoundary({ children }: { children: ReactNode }) {
  return <Suspense fallback={<RouteFallback />}>{children}</Suspense>
}
