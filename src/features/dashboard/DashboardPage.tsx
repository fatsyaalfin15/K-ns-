import { CheckSquare, Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { TransactionFormDialog } from '@/features/finance/transactions/TransactionFormDialog'
import { TaskFormDialog } from '@/features/productivity/tasks/TaskFormDialog'
import { getGreetingByHour } from '@/lib/formatters'
import { useAuthStore } from '@/store/auth.store'
import { useDashboardStore } from '@/store/dashboard.store'
import { useFinanceStore } from '@/store/finance.store'
import { BillsReminderCard } from './components/BillsReminderCard'
import { CashflowChart } from './components/CashflowChart'
import { HabitsSummaryCard } from './components/HabitsSummaryCard'
import { KpiGrid } from './components/KpiGrid'
import { RecentTransactions } from './components/RecentTransactions'
import { TodayTasksCard } from './components/TodayTasksCard'

function DashboardSkeleton() {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <Card key={idx} className="p-5 space-y-3">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-7 w-36" />
            <Skeleton className="h-4 w-28" />
          </Card>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card className="p-5 lg:col-span-8">
          <Skeleton className="h-[300px] w-full" />
        </Card>
        <Card className="p-5 lg:col-span-4">
          <Skeleton className="h-[300px] w-full" />
        </Card>
      </div>
    </div>
  )
}

export function DashboardPage() {
  const session = useAuthStore((s) => s.session)
  const snapshot = useDashboardStore((s) => s.snapshot)
  const cashflowRange = useDashboardStore((s) => s.cashflowRange)
  const error = useDashboardStore((s) => s.error)
  const loadDashboard = useDashboardStore((s) => s.loadDashboard)
  const setCashflowRange = useDashboardStore((s) => s.setCashflowRange)
  const toggleTask = useDashboardStore((s) => s.toggleTask)
  const toggleHabitToday = useDashboardStore((s) => s.toggleHabitToday)

  const categories = useFinanceStore((s) => s.categories)
  const hasLoadedFinance = useFinanceStore((s) => s.hasLoaded)
  const loadFinance = useFinanceStore((s) => s.loadFinance)

  const [txDialogOpen, setTxDialogOpen] = useState(false)
  const [taskDialogOpen, setTaskDialogOpen] = useState(false)

  useEffect(() => {
    void loadDashboard()
    if (!hasLoadedFinance) {
      void loadFinance()
    }
  }, [loadDashboard, hasLoadedFinance, loadFinance])

  const displayName = snapshot?.profile.name || session?.user.name || 'Pengguna'
  const firstName = displayName.split(' ')[0] || 'Pengguna'
  const greeting = getGreetingByHour()

  return (
    <div className="space-y-6">
      {/* Clean Greeting & Direct Quick Actions */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            {greeting}, {firstName}
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
            Pantau arus kas dan selesaikan prioritas hari ini dengan tenang.
          </p>
        </div>

        <div data-tour="quick-actions" className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setTaskDialogOpen(true)}
          >
            <CheckSquare className="size-3.5 text-sky-600 dark:text-sky-400" />
            <span>Tugas Baru</span>
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => setTxDialogOpen(true)}
          >
            <Plus className="size-3.5" />
            <span>Catat Transaksi</span>
          </Button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-destructive/30 bg-negative-muted px-4 py-3 text-xs text-negative">
          {error}
        </div>
      )}

      {!snapshot ? (
        <DashboardSkeleton />
      ) : (
        <>
          {/* 4 KPI Summary Cards */}
          <div data-tour="kpi-cards">
            <KpiGrid kpi={snapshot.kpi} />
          </div>

          {/* Upcoming Recurring Bills Reminder */}
          <BillsReminderCard />

          {/* Cashflow Chart + Today's Tasks */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div data-tour="cashflow-chart" className="lg:col-span-8">
              <CashflowChart
                data={snapshot.cashflow}
                range={cashflowRange}
                onRangeChange={(nextRange) => void setCashflowRange(nextRange)}
              />
            </div>
            <div data-tour="today-tasks" className="lg:col-span-4">
              <TodayTasksCard
                tasks={snapshot.todayTasks}
                onToggleTask={(id) => void toggleTask(id)}
              />
            </div>
          </div>

          {/* Recent Transactions + Habits & Productivity */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <RecentTransactions transactions={snapshot.recentTransactions} />
            </div>
            <div className="lg:col-span-5">
              <HabitsSummaryCard
                habits={snapshot.habits}
                todayDate={snapshot.todayDate}
                onToggleHabit={(id) => void toggleHabitToday(id)}
              />
            </div>
          </div>
        </>
      )}

      <TransactionFormDialog
        open={txDialogOpen}
        onOpenChange={setTxDialogOpen}
        categories={categories}
        defaultType="expense"
      />

      <TaskFormDialog
        open={taskDialogOpen}
        onOpenChange={setTaskDialogOpen}
      />
    </div>
  )
}
