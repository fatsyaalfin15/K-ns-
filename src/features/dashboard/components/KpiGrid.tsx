import { ArrowDownLeft, ArrowUpRight, PiggyBank, Wallet } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { useMoneyFormat } from '@/hooks/useMoneyFormat'
import { formatPercent } from '@/lib/formatters'
import type { DashboardKpiSummary } from '@/services/dashboard.service'

interface KpiGridProps {
  kpi: DashboardKpiSummary
}

export function KpiGrid({ kpi }: KpiGridProps) {
  const { formatMoney } = useMoneyFormat()
  const expenseImproved = kpi.expenseDeltaPct <= 0

  return (
    <section
      aria-label="Ringkasan keuangan"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {/* Total Saldo */}
      <Card className="p-5 transition-colors hover:border-indigo-500/30">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-muted-foreground">Total Saldo</span>
          <span className="flex size-9 items-center justify-center rounded-xl bg-indigo-500/12 text-indigo-600 dark:bg-indigo-400/15 dark:text-indigo-400">
            <Wallet className="size-4" />
          </span>
        </div>
        <div className="mt-3 text-xl font-bold tracking-tight text-foreground num-tabular sm:text-2xl">
          {formatMoney(kpi.totalBalance)}
        </div>
        <div className="mt-2.5 flex items-center justify-between text-xs text-muted-foreground">
          <span>{kpi.totalTransactionsCount} transaksi tercatat</span>
          <Badge variant="secondary">IDR</Badge>
        </div>
      </Card>

      {/* Pemasukan Bulan Ini */}
      <Card className="p-5 transition-colors hover:border-emerald-500/30">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-muted-foreground">Pemasukan</span>
          <span className="flex size-9 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-600 dark:bg-emerald-400/15 dark:text-emerald-400">
            <ArrowDownLeft className="size-4" />
          </span>
        </div>
        <div className="mt-3 text-xl font-bold tracking-tight text-foreground num-tabular sm:text-2xl">
          {formatMoney(kpi.monthlyIncome)}
        </div>
        <div className="mt-2.5 flex items-center gap-2 text-xs text-muted-foreground">
          <Badge variant={kpi.incomeDeltaPct >= 0 ? 'positive' : 'negative'}>
            {formatPercent(kpi.incomeDeltaPct)}
          </Badge>
          <span>dari bulan lalu</span>
        </div>
      </Card>

      {/* Pengeluaran Bulan Ini */}
      <Card className="p-5 transition-colors hover:border-rose-500/30">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-muted-foreground">Pengeluaran</span>
          <span className="flex size-9 items-center justify-center rounded-xl bg-rose-500/12 text-rose-600 dark:bg-rose-400/15 dark:text-rose-400">
            <ArrowUpRight className="size-4" />
          </span>
        </div>
        <div className="mt-3 text-xl font-bold tracking-tight text-foreground num-tabular sm:text-2xl">
          {formatMoney(kpi.monthlyExpense)}
        </div>
        <div className="mt-2.5 flex items-center gap-2 text-xs text-muted-foreground">
          <Badge variant={expenseImproved ? 'positive' : 'negative'}>
            {formatPercent(kpi.expenseDeltaPct)}
          </Badge>
          <span>dari bulan lalu</span>
        </div>
      </Card>

      {/* Tabungan Bersih */}
      <Card className="p-5 transition-colors hover:border-violet-500/30">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-muted-foreground">Tabungan Bersih</span>
          <span className="flex size-9 items-center justify-center rounded-xl bg-violet-500/12 text-violet-600 dark:bg-violet-400/15 dark:text-violet-400">
            <PiggyBank className="size-4" />
          </span>
        </div>
        <div className="mt-3 text-xl font-bold tracking-tight text-foreground num-tabular sm:text-2xl">
          {formatMoney(kpi.netSavings)}
        </div>
        <div className="mt-2.5 flex items-center gap-2 text-xs text-muted-foreground">
          <Badge variant="positive">{formatPercent(kpi.savingsRate, false)}</Badge>
          <span>rasio tabungan</span>
        </div>
      </Card>
    </section>
  )
}
