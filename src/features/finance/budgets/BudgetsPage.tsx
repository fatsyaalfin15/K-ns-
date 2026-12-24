import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Pencil,
  PieChart,
  Plus,
  Trash2,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { EmptyState } from '@/components/shared/EmptyState'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import type { Budget } from '@/domain/models'
import { useMoneyFormat } from '@/hooks/useMoneyFormat'
import { formatMonthYear, shiftMonthKey } from '@/lib/formatters'
import { cn } from '@/lib/utils'
import { useFinanceStore } from '@/store/finance.store'
import { actionPopup } from '@/store/action-popup.store'
import { getCategoryColorClass, getCategoryIcon } from '../finance-meta'
import { BudgetFormDialog } from './BudgetFormDialog'

function getBudgetHealth(spent: number, limit: number) {
  const ratio = limit > 0 ? (spent / limit) * 100 : 0
  if (ratio > 100) {
    return {
      pct: Math.round(ratio),
      label: 'Melebihi Batas',
      badge: 'negative' as const,
      barClass: 'bg-negative',
    }
  }
  if (ratio >= 80) {
    return {
      pct: Math.round(ratio),
      label: 'Mendekati Batas',
      badge: 'warning' as const,
      barClass: 'bg-warning',
    }
  }
  return {
    pct: Math.round(ratio),
    label: 'Aman',
    badge: 'positive' as const,
    barClass: 'bg-primary',
  }
}

export function BudgetsPage() {
  const budgets = useFinanceStore((s) => s.budgets)
  const categories = useFinanceStore((s) => s.categories)
  const selectedMonth = useFinanceStore((s) => s.selectedMonth)
  const hasLoaded = useFinanceStore((s) => s.hasLoaded)
  const loadFinance = useFinanceStore((s) => s.loadFinance)
  const setSelectedMonth = useFinanceStore((s) => s.setSelectedMonth)
  const deleteBudget = useFinanceStore((s) => s.deleteBudget)
  const { formatMoney } = useMoneyFormat()

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null)

  useEffect(() => {
    if (!hasLoaded) {
      void loadFinance()
    }
  }, [hasLoaded, loadFinance])

  const totals = useMemo(() => {
    const totalLimit = budgets.reduce((sum, b) => sum + b.limitAmount, 0)
    const totalSpent = budgets.reduce((sum, b) => sum + b.spentAmount, 0)
    const remaining = totalLimit - totalSpent
    const overCount = budgets.filter((b) => b.spentAmount > b.limitAmount).length
    return { totalLimit, totalSpent, remaining, overCount }
  }, [budgets])

  const overallHealth = getBudgetHealth(totals.totalSpent, totals.totalLimit)

  const handleCreate = () => {
    setEditingBudget(null)
    setDialogOpen(true)
  }

  const handleEdit = (budget: Budget) => {
    setEditingBudget(budget)
    setDialogOpen(true)
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-foreground sm:text-xl">
            Anggaran Bulanan
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground sm:text-[13px]">
            Tetapkan batas pengeluaran per kategori dan pantau pemakaian secara langsung.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex items-center rounded-md border border-border bg-card p-0.5">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-7"
              onClick={() => void setSelectedMonth(shiftMonthKey(selectedMonth, -1))}
              aria-label="Bulan sebelumnya"
            >
              <ChevronLeft className="size-3.5" />
            </Button>
            <span className="min-w-[126px] px-2 text-center text-xs font-medium text-foreground">
              {formatMonthYear(selectedMonth)}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-7"
              onClick={() => void setSelectedMonth(shiftMonthKey(selectedMonth, 1))}
              aria-label="Bulan berikutnya"
            >
              <ChevronRight className="size-3.5" />
            </Button>
          </div>

          <Button type="button" size="sm" onClick={handleCreate}>
            <Plus className="size-3.5" />
            <span>Atur Anggaran</span>
          </Button>
        </div>
      </div>

      {/* Overall Summary Card */}
      <Card className="p-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <span className="text-xs font-medium text-muted-foreground">
              Total Anggaran
            </span>
            <p className="mt-1 text-xl font-semibold text-foreground num-tabular">
              {formatMoney(totals.totalLimit)}
            </p>
          </div>
          <div>
            <span className="text-xs font-medium text-muted-foreground">
              Terpakai ({overallHealth.pct}%)
            </span>
            <p className="mt-1 text-xl font-semibold text-foreground num-tabular">
              {formatMoney(totals.totalSpent)}
            </p>
          </div>
          <div>
            <span className="text-xs font-medium text-muted-foreground">
              {totals.remaining >= 0 ? 'Sisa Anggaran' : 'Kelebihan Pengeluaran'}
            </span>
            <p
              className={cn(
                'mt-1 text-xl font-semibold num-tabular',
                totals.remaining >= 0 ? 'text-positive' : 'text-negative',
              )}
            >
              {formatMoney(Math.abs(totals.remaining))}
            </p>
          </div>
        </div>

        {totals.totalLimit > 0 && (
          <div className="mt-4 space-y-2 border-t border-border pt-4">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <Badge variant={overallHealth.badge}>{overallHealth.label}</Badge>
                {totals.overCount > 0 && (
                  <span className="inline-flex items-center gap-1 text-negative">
                    <AlertTriangle className="size-3" />
                    {totals.overCount} kategori melewati batas
                  </span>
                )}
              </div>
              <span className="text-muted-foreground num-tabular">
                {budgets.length} kategori dianggarkan
              </span>
            </div>
            <Progress
              value={Math.min(100, overallHealth.pct)}
              indicatorClassName={overallHealth.barClass}
              className="h-2"
            />
          </div>
        )}
      </Card>

      {/* Budget List */}
      {budgets.length === 0 ? (
        <EmptyState
          icon={PieChart}
          title={`Belum ada anggaran untuk ${formatMonthYear(selectedMonth)}`}
          description="Tambahkan batas pengeluaran per kategori agar pengeluaran bulanan tetap terkendali."
          action={
            <Button type="button" size="sm" onClick={handleCreate}>
              <Plus className="size-3.5" />
              Buat Anggaran Pertama
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {budgets.map((budget) => {
            const Icon = getCategoryIcon(budget.categoryId, categories)
            const colorClass = getCategoryColorClass(budget.categoryId, categories)
            const health = getBudgetHealth(budget.spentAmount, budget.limitAmount)
            const diff = budget.limitAmount - budget.spentAmount

            return (
              <Card key={budget.id} className="p-5 space-y-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={cn(
                        'flex size-9 shrink-0 items-center justify-center rounded-xl',
                        colorClass,
                      )}
                    >
                      <Icon className="size-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {budget.categoryName}
                      </p>
                      <p className="text-[11px] text-muted-foreground num-tabular">
                        {formatMoney(budget.spentAmount)} dari {formatMoney(budget.limitAmount)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <Badge variant={health.badge} className="num-tabular">
                      {health.pct}%
                    </Badge>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => handleEdit(budget)}
                      aria-label="Edit anggaran"
                    >
                      <Pencil className="size-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        void deleteBudget(budget.id).then(() => {
                          actionPopup.deleted('Anggaran Berhasil Dihapus', {
                            description: budget.categoryName,
                          })
                        })
                      }}
                      aria-label="Hapus anggaran"
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </div>

                <Progress
                  value={Math.min(100, health.pct)}
                  indicatorClassName={health.barClass}
                  className="h-2"
                />

                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">{health.label}</span>
                  <span
                    className={cn(
                      'font-medium num-tabular',
                      diff >= 0 ? 'text-muted-foreground' : 'text-negative',
                    )}
                  >
                    {diff >= 0
                      ? `Sisa ${formatMoney(diff)}`
                      : `Lebih ${formatMoney(Math.abs(diff))}`}
                  </span>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      <BudgetFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        month={selectedMonth}
        categories={categories}
        editingBudget={editingBudget}
      />
    </div>
  )
}
