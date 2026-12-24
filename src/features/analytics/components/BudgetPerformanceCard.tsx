import { ChevronLeft, ChevronRight, PieChart } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EmptyState } from '@/components/shared/EmptyState'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { useMoneyFormat } from '@/hooks/useMoneyFormat'
import { formatMonthYear, shiftMonthKey } from '@/lib/formatters'
import { cn } from '@/lib/utils'
import type { FinancialAnalyticsReport } from '@/services/analytics.service'

interface BudgetPerformanceCardProps {
  selectedMonth: string
  summary: FinancialAnalyticsReport['budgetMonthSummary']
  onMonthChange: (month: string) => void
}

export function BudgetPerformanceCard({
  selectedMonth,
  summary,
  onMonthChange,
}: BudgetPerformanceCardProps) {
  const { formatMoney } = useMoneyFormat()
  return (
    <Card className="flex flex-col">
      <CardHeader className="flex-row flex-wrap items-start justify-between gap-3 space-y-0">
        <div>
          <CardTitle>Performa Anggaran Bulanan</CardTitle>
          <CardDescription>
            Realisasi pengeluaran dibanding batas anggaran per kategori
          </CardDescription>
        </div>

        <div className="inline-flex items-center rounded-md border border-border bg-background p-0.5">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-7"
            onClick={() => onMonthChange(shiftMonthKey(selectedMonth, -1))}
            aria-label="Bulan sebelumnya"
          >
            <ChevronLeft className="size-3.5" />
          </Button>
          <span className="min-w-[116px] px-2 text-center text-xs font-medium text-foreground">
            {formatMonthYear(selectedMonth)}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-7"
            onClick={() => onMonthChange(shiftMonthKey(selectedMonth, 1))}
            aria-label="Bulan berikutnya"
          >
            <ChevronRight className="size-3.5" />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="flex-1 space-y-4">
        {summary.items.length === 0 ? (
          <EmptyState
            icon={PieChart}
            title={`Tidak ada anggaran di ${formatMonthYear(selectedMonth)}`}
            description="Atur batas pengeluaran bulanan untuk memantau kedisiplinan anggaran pada bulan ini."
            className="py-8"
            action={
              <Button asChild variant="outline" size="sm">
                <Link to="/finance/budgets">Kelola Anggaran</Link>
              </Button>
            }
          />
        ) : (
          <>
            {/* Top summary bar */}
            <div className="grid grid-cols-3 gap-2 rounded-lg border border-border bg-muted/30 p-3 text-xs">
              <div>
                <p className="text-[11px] text-muted-foreground">Kepatuhan</p>
                <p className="mt-0.5 font-semibold text-foreground num-tabular">
                  {summary.onTrackCount}/{summary.totalCount} aman ({summary.adherencePct}%)
                </p>
              </div>
              <div>
                <p className="text-[11px] text-muted-foreground">Realisasi</p>
                <p className="mt-0.5 font-semibold text-foreground num-tabular">
                  {formatMoney(summary.totalSpent)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-muted-foreground">
                  {summary.remaining >= 0 ? 'Sisa' : 'Over'}
                </p>
                <p
                  className={cn(
                    'mt-0.5 font-semibold num-tabular',
                    summary.remaining >= 0 ? 'text-positive' : 'text-negative',
                  )}
                >
                  {formatMoney(Math.abs(summary.remaining))}
                </p>
              </div>
            </div>

            {/* Category breakdown rows */}
            <div className="space-y-3">
              {summary.items.map((item) => {
                const badgeVariant =
                  item.status === 'over'
                    ? 'negative'
                    : item.status === 'warning'
                      ? 'warning'
                      : 'positive'
                const barClass =
                  item.status === 'over'
                    ? 'bg-negative'
                    : item.status === 'warning'
                      ? 'bg-warning'
                      : 'bg-primary'

                return (
                  <div key={item.id} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="truncate font-medium text-foreground">
                        {item.categoryName}
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-muted-foreground num-tabular">
                          {formatMoney(item.spentAmount)} / {formatMoney(item.limitAmount)}
                        </span>
                        <Badge variant={badgeVariant} className="num-tabular">
                          {item.utilizationPct}%
                        </Badge>
                      </div>
                    </div>
                    <Progress
                      value={Math.min(100, item.utilizationPct)}
                      indicatorClassName={barClass}
                    />
                  </div>
                )
              })}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}
