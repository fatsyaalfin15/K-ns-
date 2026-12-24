import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { CurrencyInput } from '@/components/shared/CurrencyInput'
import { DEFAULT_LARGE_PRESETS } from '@/components/shared/currency-presets'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import type { FinancialGoal } from '@/domain/models'
import { formatIDR } from '@/lib/formatters'
import { useFinanceStore } from '@/store/finance.store'
import { actionPopup } from '@/store/action-popup.store'
import { type GoalContributeValues, goalContributeSchema } from '../schemas'

interface GoalContributeDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  goal: FinancialGoal | null
}

export function GoalContributeDialog({
  open,
  onOpenChange,
  goal,
}: GoalContributeDialogProps) {
  const contributeToGoal = useFinanceStore((s) => s.contributeToGoal)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<GoalContributeValues>({
    resolver: zodResolver(goalContributeSchema),
    defaultValues: {
      amount: Number.NaN,
    },
  })

  useEffect(() => {
    if (open) {
      reset({ amount: Number.NaN })
    }
  }, [open, reset])

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) setSubmitError(null)
    onOpenChange(nextOpen)
  }

  const onSubmit = async (values: GoalContributeValues) => {
    if (!goal) return
    setSubmitError(null)
    try {
      await contributeToGoal({
        goalId: goal.id,
        amount: values.amount,
      })
      onOpenChange(false)
      actionPopup.added(
        'Setoran Dana Berhasil Ditambahkan',
        `${formatIDR(values.amount)} → ${goal.title}`,
      )
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Gagal menyetor dana.')
    }
  }

  const remaining = goal ? Math.max(0, goal.targetAmount - goal.currentAmount) : 0

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-md">
        <div>
          <DialogTitle>Setor Dana ke Target</DialogTitle>
          <DialogDescription className="mt-1">
            {goal
              ? `${goal.title} · Sisa target ${formatIDR(remaining)}`
              : 'Tambahkan kontribusi tabungan Anda.'}
          </DialogDescription>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="contrib-amount">Nominal Setoran</Label>
            <Controller
              control={control}
              name="amount"
              render={({ field }) => (
                <CurrencyInput
                  id="contrib-amount"
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  placeholder="1.000.000"
                  presets={DEFAULT_LARGE_PRESETS}
                />
              )}
            />
            {errors.amount && (
              <p className="text-[11px] text-negative">{errors.amount.message}</p>
            )}
          </div>

          {submitError && (
            <div className="rounded-md border border-destructive/30 bg-negative-muted px-3 py-2 text-xs text-negative">
              {submitError}
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Batal
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Menyimpan...' : 'Setor Dana'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
