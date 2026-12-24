import { Calendar, Pencil, PiggyBank, Plus, Target, Trash2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { EmptyState } from '@/components/shared/EmptyState'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import type { FinancialGoal } from '@/domain/models'
import { useMoneyFormat } from '@/hooks/useMoneyFormat'
import { formatDateShort } from '@/lib/formatters'
import { useFinanceStore } from '@/store/finance.store'
import { actionPopup } from '@/store/action-popup.store'
import { GOAL_STATUS_META } from '../finance-meta'
import { GoalContributeDialog } from './GoalContributeDialog'
import { GoalFormDialog } from './GoalFormDialog'

function estimateMonthlyNeed(goal: FinancialGoal): number | null {
  const remaining = goal.targetAmount - goal.currentAmount
  if (remaining <= 0) return 0
  const now = new Date()
  const target = new Date(goal.deadline)
  const monthsLeft =
    (target.getFullYear() - now.getFullYear()) * 12 +
    (target.getMonth() - now.getMonth())
  if (monthsLeft <= 0) return remaining
  return Math.ceil(remaining / monthsLeft)
}

export function GoalsPage() {
  const goals = useFinanceStore((s) => s.goals)
  const hasLoaded = useFinanceStore((s) => s.hasLoaded)
  const loadFinance = useFinanceStore((s) => s.loadFinance)
  const deleteGoal = useFinanceStore((s) => s.deleteGoal)
  const { formatMoney } = useMoneyFormat()

  const [goalDialogOpen, setGoalDialogOpen] = useState(false)
  const [editingGoal, setEditingGoal] = useState<FinancialGoal | null>(null)
  const [contributingGoal, setContributingGoal] = useState<FinancialGoal | null>(null)

  useEffect(() => {
    if (!hasLoaded) {
      void loadFinance()
    }
  }, [hasLoaded, loadFinance])

  const summary = useMemo(() => {
    const totalCurrent = goals.reduce((s, g) => s + g.currentAmount, 0)
    const totalTarget = goals.reduce((s, g) => s + g.targetAmount, 0)
    const completedCount = goals.filter((g) => g.status === 'completed').length
    const overallPct =
      totalTarget > 0 ? Math.min(100, Math.round((totalCurrent / totalTarget) * 100)) : 0
    return { totalCurrent, totalTarget, completedCount, overallPct }
  }, [goals])

  const handleOpenCreate = () => {
    setEditingGoal(null)
    setGoalDialogOpen(true)
  }

  const handleOpenEdit = (goal: FinancialGoal) => {
    setEditingGoal(goal)
    setGoalDialogOpen(true)
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-foreground sm:text-xl">
            Target Keuangan
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground sm:text-[13px]">
            Rencanakan dana darurat, tabungan jangka panjang, dan pantau progresnya.
          </p>
        </div>

        <Button type="button" size="sm" onClick={handleOpenCreate}>
          <Plus className="size-3.5" />
          <span>Buat Target</span>
        </Button>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Card className="p-4">
          <span className="text-xs font-medium text-muted-foreground">
            Total Dana Terkumpul
          </span>
          <p className="mt-1.5 text-lg font-semibold text-foreground num-tabular">
            {formatMoney(summary.totalCurrent)}
          </p>
        </Card>
        <Card className="p-4">
          <span className="text-xs font-medium text-muted-foreground">
            Total Target Tabungan
          </span>
          <p className="mt-1.5 text-lg font-semibold text-foreground num-tabular">
            {formatMoney(summary.totalTarget)}
          </p>
        </Card>
        <Card className="p-4">
          <span className="text-xs font-medium text-muted-foreground">
            Progres Keseluruhan
          </span>
          <div className="mt-1.5 flex items-baseline justify-between">
            <p className="text-lg font-semibold text-foreground num-tabular">
              {summary.overallPct}%
            </p>
            <span className="text-xs text-muted-foreground num-tabular">
              {summary.completedCount}/{goals.length} tercapai
            </span>
          </div>
        </Card>
      </div>

      {/* Goal Cards */}
      {goals.length === 0 ? (
        <EmptyState
          icon={Target}
          title="Belum ada target keuangan"
          description="Mulai buat target tabungan atau dana darurat untuk menjaga arah keuangan Anda."
          action={
            <Button type="button" size="sm" onClick={handleOpenCreate}>
              <Plus className="size-3.5" />
              Buat Target Pertama
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {goals.map((goal) => {
            const pct =
              goal.targetAmount > 0
                ? Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100))
                : 0
            const remaining = Math.max(0, goal.targetAmount - goal.currentAmount)
            const statusMeta = GOAL_STATUS_META[goal.status]
            const monthlyNeed = estimateMonthlyNeed(goal)

            return (
              <Card key={goal.id} className="flex flex-col justify-between p-5">
                <div className="space-y-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="truncate text-sm font-semibold text-foreground">
                          {goal.title}
                        </h3>
                        <Badge variant={statusMeta.badgeVariant}>
                          {statusMeta.label}
                        </Badge>
                      </div>
                      <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                        <Calendar className="size-3" />
                        Tenggat {formatDateShort(goal.deadline)}{' '}
                        {new Date(goal.deadline).getFullYear()}
                      </p>
                    </div>

                    <span className="text-sm font-semibold text-foreground num-tabular">
                      {pct}%
                    </span>
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-baseline justify-between text-xs">
                      <span className="font-semibold text-foreground num-tabular">
                        {formatMoney(goal.currentAmount)}
                      </span>
                      <span className="text-muted-foreground num-tabular">
                        target {formatMoney(goal.targetAmount)}
                      </span>
                    </div>
                    <Progress
                      value={pct}
                      indicatorClassName={
                        goal.status === 'completed' ? 'bg-positive' : 'bg-violet-500'
                      }
                      className="h-2"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
                    <span className="num-tabular">
                      {remaining > 0 ? `Kurang ${formatMoney(remaining)}` : 'Target terpenuhi'}
                    </span>
                    {monthlyNeed !== null && monthlyNeed > 0 && (
                      <span className="num-tabular">
                        Estimasi {formatMoney(monthlyNeed)}/bln
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={goal.status === 'completed'}
                    onClick={() => setContributingGoal(goal)}
                    className="h-7 text-xs"
                  >
                    <PiggyBank className="size-3" />
                    <span>Setor Dana</span>
                  </Button>

                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => handleOpenEdit(goal)}
                      aria-label="Edit target"
                    >
                      <Pencil className="size-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        void deleteGoal(goal.id).then(() => {
                          actionPopup.deleted('Target Keuangan Berhasil Dihapus', {
                            description: goal.title,
                          })
                        })
                      }}
                      aria-label="Hapus target"
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      <GoalFormDialog
        open={goalDialogOpen}
        onOpenChange={setGoalDialogOpen}
        editingGoal={editingGoal}
      />

      <GoalContributeDialog
        open={Boolean(contributingGoal)}
        onOpenChange={(isOpen) => {
          if (!isOpen) setContributingGoal(null)
        }}
        goal={contributingGoal}
      />
    </div>
  )
}
