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
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import type { Budget, TransactionCategory } from '@/domain/models'
import { formatMonthYear } from '@/lib/formatters'
import { useFinanceStore } from '@/store/finance.store'
import { actionPopup } from '@/store/action-popup.store'
import { toast } from '@/store/toast.store'
import { type BudgetFormValues, budgetFormSchema } from '../schemas'

interface BudgetFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  month: string
  categories: TransactionCategory[]
  editingBudget?: Budget | null
}

export function BudgetFormDialog({
  open,
  onOpenChange,
  month,
  categories,
  editingBudget,
}: BudgetFormDialogProps) {
  const saveBudget = useFinanceStore((s) => s.saveBudget)
  const updateBudgetLimit = useFinanceStore((s) => s.updateBudgetLimit)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const expenseCategories = useMemo(
    () => categories.filter((c) => c.type === 'expense'),
    [categories],
  )

  const defaultValues = useMemo<BudgetFormValues>(() => {
    if (editingBudget) {
      return {
        categoryId: editingBudget.categoryId,
        limitAmount: editingBudget.limitAmount,
      }
    }
    return {
      categoryId: expenseCategories[0]?.id ?? '',
      limitAmount: Number.NaN,
    }
  }, [editingBudget, expenseCategories])

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<BudgetFormValues>({
    resolver: zodResolver(budgetFormSchema),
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

  const onSubmit = async (values: BudgetFormValues) => {
    setSubmitError(null)
    try {
      if (editingBudget) {
        await updateBudgetLimit(editingBudget.id, values.limitAmount)
        toast.success('Batas anggaran diperbarui')
      } else {
        await saveBudget({
          categoryId: values.categoryId,
          month,
          limitAmount: values.limitAmount,
        })
        const catName =
          categories.find((c) => c.id === values.categoryId)?.name ?? 'Kategori'
        onOpenChange(false)
        actionPopup.added('Anggaran Berhasil Ditambahkan', catName)
        return
      }
      onOpenChange(false)
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Gagal menyimpan anggaran.')
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-md">
        <div>
          <DialogTitle>
            {editingBudget ? 'Ubah Batas Anggaran' : 'Atur Anggaran Bulanan'}
          </DialogTitle>
          <DialogDescription className="mt-1">
            Periode {formatMonthYear(month)} · Pemakaian dihitung otomatis dari transaksi
            pengeluaran.
          </DialogDescription>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="bdg-category">Kategori Pengeluaran</Label>
            <Select
              id="bdg-category"
              disabled={Boolean(editingBudget)}
              {...register('categoryId')}
            >
              <option value="">Pilih kategori...</option>
              {expenseCategories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </Select>
            {errors.categoryId && (
              <p className="text-[11px] text-negative">{errors.categoryId.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="bdg-limit">Batas Pengeluaran Bulanan</Label>
            <Controller
              control={control}
              name="limitAmount"
              render={({ field }) => (
                <CurrencyInput
                  id="bdg-limit"
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  placeholder="2.500.000"
                  presets={DEFAULT_LARGE_PRESETS}
                />
              )}
            />
            {errors.limitAmount && (
              <p className="text-[11px] text-negative">{errors.limitAmount.message}</p>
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
              {isSubmitting ? 'Menyimpan...' : 'Simpan Anggaran'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
