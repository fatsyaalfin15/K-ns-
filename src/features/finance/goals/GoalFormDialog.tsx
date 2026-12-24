import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useMemo, useState } from 'react'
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
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import type { FinancialGoal } from '@/domain/models'
import { toDateInputValue } from '@/lib/formatters'
import { useFinanceStore } from '@/store/finance.store'
import { actionPopup } from '@/store/action-popup.store'
import { toast } from '@/store/toast.store'
import { type GoalFormValues, goalFormSchema } from '../schemas'

interface GoalFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  editingGoal?: FinancialGoal | null
}

function defaultDeadlineDate(): string {
  const d = new Date()
  d.setMonth(d.getMonth() + 6)
  return toDateInputValue(d.toISOString())
}

export function GoalFormDialog({
  open,
  onOpenChange,
  editingGoal,
}: GoalFormDialogProps) {
  const createGoal = useFinanceStore((s) => s.createGoal)
  const updateGoal = useFinanceStore((s) => s.updateGoal)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const defaultValues = useMemo<GoalFormValues>(() => {
    if (editingGoal) {
      return {
        title: editingGoal.title,
        targetAmount: editingGoal.targetAmount,
        currentAmount: editingGoal.currentAmount,
        deadline: editingGoal.deadline,
        status: editingGoal.status,
      }
    }
    return {
      title: '',
      targetAmount: Number.NaN,
      currentAmount: 0,
      deadline: defaultDeadlineDate(),
      status: 'active',
    }
  }, [editingGoal])

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<GoalFormValues>({
    resolver: zodResolver(goalFormSchema),
    defaultValues,
  })

  useEffect(() => {
    if (open) {
      reset(defaultValues)
    }
  }, [open, reset, defaultValues])

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) setSubmitError(null)
    onOpenChange(nextOpen)
  }

  const onSubmit = async (values: GoalFormValues) => {
    setSubmitError(null)
    try {
      if (editingGoal) {
        await updateGoal(editingGoal.id, values)
        toast.success('Target keuangan diperbarui', { description: values.title })
      } else {
        await createGoal(values)
        onOpenChange(false)
        actionPopup.added('Target Keuangan Berhasil Ditambahkan', values.title)
        return
      }
      onOpenChange(false)
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Gagal menyimpan target keuangan.',
      )
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-md">
        <div>
          <DialogTitle>
            {editingGoal ? 'Edit Target Keuangan' : 'Buat Target Keuangan'}
          </DialogTitle>
          <DialogDescription className="mt-1">
            Tetapkan tujuan tabungan dan tenggat waktu untuk memantau progres secara terukur.
          </DialogDescription>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="goal-title">Nama Target</Label>
            <Input
              id="goal-title"
              placeholder="Mis. Dana Darurat 6 Bulan, DP Rumah, Liburan"
              {...register('title')}
            />
            {errors.title && (
              <p className="text-[11px] text-negative">{errors.title.message}</p>
            )}
          </div>

          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="goal-target">Target Dana</Label>
              <Controller
                control={control}
                name="targetAmount"
                render={({ field }) => (
                  <CurrencyInput
                    id="goal-target"
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    placeholder="50.000.000"
                    presets={DEFAULT_LARGE_PRESETS}
                  />
                )}
              />
              {errors.targetAmount && (
                <p className="text-[11px] text-negative">
                  {errors.targetAmount.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="goal-current">Terkumpul Saat Ini</Label>
              <Controller
                control={control}
                name="currentAmount"
                render={({ field }) => (
                  <CurrencyInput
                    id="goal-current"
                    value={field.value}
                    onChange={(val) => field.onChange(Number.isNaN(val) ? 0 : val)}
                    onBlur={field.onBlur}
                    placeholder="0"
                  />
                )}
              />
              {errors.currentAmount && (
                <p className="text-[11px] text-negative">
                  {errors.currentAmount.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="goal-deadline">Tenggat Waktu</Label>
              <Input id="goal-deadline" type="date" {...register('deadline')} />
              {errors.deadline && (
                <p className="text-[11px] text-negative">{errors.deadline.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="goal-status">Status</Label>
              <Select id="goal-status" {...register('status')}>
                <option value="active">Aktif</option>
                <option value="paused">Dijeda</option>
                <option value="completed">Tercapai</option>
              </Select>
            </div>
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
              {isSubmitting
                ? 'Menyimpan...'
                : editingGoal
                  ? 'Simpan Perubahan'
                  : 'Simpan Target'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
