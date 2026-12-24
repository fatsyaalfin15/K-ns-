import {
  Activity,
  ArrowDownLeft,
  ArrowUpRight,
  BarChart3,
  PiggyBank,
  Wallet,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useMoneyFormat } from '@/hooks/useMoneyFormat'
import { cn } from '@/lib/utils'
import type { AnalyticsRangeMonths } from '@/services/analytics.service'
import { useAnalyticsStore } from '@/store/analytics.store'
import { BudgetPerformanceCard } from './components/BudgetPerformanceCard'
import { ExpenseCategoryChart } from './components/ExpenseCategoryChart'
import { IncomeExpenseChart } from './components/IncomeExpenseChart'
import { MonthlyTrendChart } from './components/MonthlyTrendChart'
import { ProductivityAnalyticsSection } from './components/ProductivityAnalyticsSection'

function AnalyticsSkeleton() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="p-5 space-y-3">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-7 w-32" />
            <Skeleton className="h-3.5 w-28" />
          </Card>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <Skeleton className="h-[280px] w-full" />
        </Card>
        <Card className="p-5">
          <Skeleton className="h-[280px] w-full" />
        </Card>
      </div>
    </div>
  )
}

export function AnalyticsPage() {
  const snapshot = useAnalyticsStore((s) => s.snapshot)
  const rangeMonths = useAnalyticsStore((s) => s.rangeMonths)
  const selectedMonth = useAnalyticsStore((s) => s.selectedMonth)
  const error = useAnalyticsStore((s) => s.error)
  const loadAnalytics = useAnalyticsStore((s) => s.loadAnalytics)
  const setRangeMonths = useAnalyticsStore((s) => s.setRangeMonths)
  const setSelectedMonth = useAnalyticsStore((s) => s.setSelectedMonth)

  const [activeTab, setActiveTab] = useState<'finance' | 'productivity'>('finance')
  const { formatMoney } = useMoneyFormat()

  useEffect(() => {
    void loadAnalytics()
  }, [loadAnalytics])

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-foreground sm:text-xl">
            Laporan &amp; Analitik
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground sm:text-[13px]">
            Evaluasi arus kas, pola pengeluaran kategori, performa anggaran, dan produktivitas harian.
          </p>
        </div>

        {activeTab === 'finance' && (
          <Tabs
            value={String(rangeMonths)}
            onValueChange={(v) =>
              void setRangeMonths(Number(v) as AnalyticsRangeMonths)
            }
          >
            <TabsList>
              <TabsTrigger value="3">3 Bulan</TabsTrigger>
              <TabsTrigger value="6">6 Bulan</TabsTrigger>
              <TabsTrigger value="12">12 Bulan</TabsTrigger>
            </TabsList>
          </Tabs>
        )}
      </div>

      {error && (
        <div className="rounded-lg border border-destructive/30 bg-negative-muted px-4 py-3 text-xs text-negative">
          {error}
        </div>
      )}

      {!snapshot ? (
        <AnalyticsSkeleton />
      ) : (
        <Tabs
          value={activeTab}
          onValueChange={(v) => setActiveTab(v as 'finance' | 'productivity')}
        >
          <TabsList>
            <TabsTrigger value="finance" className="gap-1.5">
              <BarChart3 className="size-3.5" />
              <span>Laporan Keuangan</span>
            </TabsTrigger>
            <TabsTrigger value="productivity" className="gap-1.5">
              <Activity className="size-3.5" />
              <span>Produktivitas &amp; Kebiasaan</span>
            </TabsTrigger>
          </TabsList>

          {/* FINANCIAL ANALYTICS TAB */}
          <TabsContent value="finance" className="space-y-5">
            {/* 4 Financial Period Summary KPIs */}
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
              <Card className="p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-foreground">
                    Total Pemasukan ({rangeMonths}B)
                  </span>
                  <span className="flex size-8 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-600 dark:bg-emerald-400/15 dark:text-emerald-400">
                    <ArrowDownLeft className="size-4" />
                  </span>
                </div>
                <p className="mt-2.5 text-xl font-bold tracking-tight text-foreground num-tabular">
                  {formatMoney(snapshot.financial.totalIncome)}
                </p>
                <p className="mt-1.5 text-[11px] text-muted-foreground num-tabular">
                  Rata-rata{' '}
                  {formatMoney(Math.round(snapshot.financial.totalIncome / rangeMonths))}
                  /bln
                </p>
              </Card>

              <Card className="p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-foreground">
                    Total Pengeluaran ({rangeMonths}B)
                  </span>
                  <span className="flex size-8 items-center justify-center rounded-xl bg-rose-500/12 text-rose-600 dark:bg-rose-400/15 dark:text-rose-400">
                    <ArrowUpRight className="size-4" />
                  </span>
                </div>
                <p className="mt-2.5 text-xl font-bold tracking-tight text-foreground num-tabular">
                  {formatMoney(snapshot.financial.totalExpense)}
                </p>
                <p className="mt-1.5 text-[11px] text-muted-foreground num-tabular">
                  Rata-rata {formatMoney(snapshot.financial.avgMonthlyExpense)}/bln
                </p>
              </Card>

              <Card className="p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-foreground">
                    Surplus Bersih ({rangeMonths}B)
                  </span>
                  <span className="flex size-8 items-center justify-center rounded-xl bg-indigo-500/12 text-indigo-600 dark:bg-indigo-400/15 dark:text-indigo-400">
                    <Wallet className="size-4" />
                  </span>
                </div>
                <p
                  className={cn(
                    'mt-2.5 text-xl font-bold tracking-tight num-tabular',
                    snapshot.financial.netCashflow >= 0
                      ? 'text-positive'
                      : 'text-negative',
                  )}
                >
                  {formatMoney(snapshot.financial.netCashflow, {
                    showSign: snapshot.financial.netCashflow > 0,
                  })}
                </p>
                <p className="mt-1.5 text-[11px] text-muted-foreground">
                  Akumulasi pemasukan dikurangi pengeluaran
                </p>
              </Card>

              <Card className="p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-foreground">
                    Rasio Tabungan
                  </span>
                  <span className="flex size-8 items-center justify-center rounded-xl bg-violet-500/12 text-violet-600 dark:bg-violet-400/15 dark:text-violet-400">
                    <PiggyBank className="size-4" />
                  </span>
                </div>
                <p className="mt-2.5 text-xl font-bold tracking-tight text-foreground num-tabular">
                  {snapshot.financial.avgSavingsRate}%
                </p>
                <p className="mt-1.5 text-[11px] text-muted-foreground">
                  {snapshot.financial.avgSavingsRate >= 20
                    ? 'Sehat (di atas target ideal 20%)'
                    : 'Di bawah target ideal 20%'}
                </p>
              </Card>
            </div>

            {/* Row 1: Income vs Expense + Category Distribution */}
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
              <div className="xl:col-span-7">
                <IncomeExpenseChart data={snapshot.financial.monthlyTrend} />
              </div>
              <div className="xl:col-span-5">
                <ExpenseCategoryChart
                  items={snapshot.financial.categoryDistribution}
                  rangeMonths={rangeMonths}
                />
              </div>
            </div>

            {/* Row 2: Monthly Savings Trend + Budget Performance */}
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
              <div className="xl:col-span-6">
                <MonthlyTrendChart data={snapshot.financial.monthlyTrend} />
              </div>
              <div className="xl:col-span-6">
                <BudgetPerformanceCard
                  selectedMonth={selectedMonth}
                  summary={snapshot.financial.budgetMonthSummary}
                  onMonthChange={(m) => void setSelectedMonth(m)}
                />
              </div>
            </div>
          </TabsContent>

          {/* PRODUCTIVITY ANALYTICS TAB */}
          <TabsContent value="productivity">
            <ProductivityAnalyticsSection report={snapshot.productivity} />
          </TabsContent>
        </Tabs>
      )}
    </div>
  )
}
