import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useMemo, useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { CurrencyInput } from '@/components/shared/CurrencyInput'
import { DEFAULT_TX_PRESETS } from '@/components/shared/currency-presets'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { DebtDirection, DebtRecord } from '@/domain/models'
import { cn } from '@/lib/utils'
import { useFinanceStore } from '@/store/finance.store'
import { actionPopup } from '@/store/action-popup.store'
import { toast } from '@/store/toast.store'
import { type DebtFormValues, debtFormSchema } from '../schemas'

interface DebtFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  editingDebt?: DebtRecord | null
  defaultDirection?: DebtDirection
}

export function DebtFormDialog({
  open,
  onOpenChange,
  editingDebt,
  defaultDirection = 'receivable',
}: DebtFormDialogProps) {
  const createDebt = useFinanceStore((s) => s.createDebt)
  const updateDebt = useFinanceStore((s) => s.updateDebt)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const defaultValues = useMemo<DebtFormValues>(() => {
    if (editingDebt) {
      return {
        direction: editingDebt.direction,
        personName: editingDebt.personName,
        title: editingDebt.title,
        totalAmount: editingDebt.totalAmount,
        paidAmount: editingDebt.paidAmount,
        dueDate: editingDebt.dueDate ?? '',
        notes: editingDebt.notes ?? '',
      }
    }
    return {
      direction: defaultDirection,
      personName: '',
      title: '',
      totalAmount: Number.NaN,
      paidAmount: 0,
      dueDate: '',
      notes: '',
    }
  }, [editingDebt, defaultDirection])

  const {
    register,
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<DebtFormValues>({
    resolver: zodResolver(debtFormSchema),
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

  const direction = useWatch({ control, name: 'direction' })

  const onSubmit = async (values: DebtFormValues) => {
    setSubmitError(null)
    try {
      const payload = {
        direction: values.direction,
        personName: values.personName,
        title: values.title,
        totalAmount: values.totalAmount,
        paidAmount: values.paidAmount,
        dueDate: values.dueDate || undefined,
        notes: values.notes,
      }
      if (editingDebt) {
        await updateDebt(editingDebt.id, payload)
        toast.success('Catatan diperbarui', { description: values.title })
      } else {
        await createDebt(payload)
        handleOpenChange(false)
        actionPopup.added(
          values.direction === 'receivable'
            ? 'Piutang Berhasil Ditambahkan'
            : 'Utang Berhasil Ditambahkan',
          `${values.personName} · ${values.title}`,
        )
        return
      }
      handleOpenChange(false)
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Gagal menyimpan catatan.')
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-md max-h-[90dvh] overflow-y-auto">
        <div>
          <DialogTitle>
            {editingDebt ? 'Edit Utang / Piutang' : 'Catat Utang / Piutang'}
          </DialogTitle>
          <DialogDescription className="mt-1">
            Lacak pinjaman, cicilan, atau patungan split bill agar kekayaan bersih tetap akurat.
          </DialogDescription>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-1 rounded-xl border border-border bg-muted/60 p-1">
            <button
              type="button"
              onClick={() => setValue('direction', 'receivable')}
              className={cn(
                'rounded-lg py-1.5 text-xs font-medium transition-all cursor-pointer',
                direction === 'receivable'
                  ? 'bg-card text-emerald-600 dark:text-emerald-400 shadow-xs font-semibold'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              Piutang (Orang Lain)
            </button>
            <button
              type="button"
              onClick={() => setValue('direction', 'payable')}
              className={cn(
                'rounded-lg py-1.5 text-xs font-medium transition-all cursor-pointer',
                direction === 'payable'
                  ? 'bg-card text-rose-600 dark:text-rose-400 shadow-xs font-semibold'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              Utang (Saya)
            </button>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="debt-person">
              {direction === 'receivable' ? 'Nama Peminjam / Teman' : 'Pihak Pemberi Pinjaman'}
            </Label>
            <Input
              id="debt-person"
              placeholder={
                direction === 'receivable'
                  ? 'Mis. Dimas Arya'
                  : 'Mis. Kartu Kredit BCA, Budi'
              }
              {...register('personName')}
            />
            {errors.personName && (
              <p className="text-[11px] text-negative">{errors.personName.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="debt-title">Keterangan</Label>
            <Input
              id="debt-title"
              placeholder="Mis. Split bill makan malam, Cicilan laptop"
              {...register('title')}
            />
            {errors.title && (
              <p className="text-[11px] text-negative">{errors.title.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="debt-total">Total Nominal</Label>
            <Controller
              control={control}
              name="totalAmount"
              render={({ field }) => (
                <CurrencyInput
                  id="debt-total"
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  placeholder="350.000"
                  presets={DEFAULT_TX_PRESETS}
                />
              )}
            />
            {errors.totalAmount && (
              <p className="text-[11px] text-negative">{errors.totalAmount.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="debt-paid">Sudah Dibayar</Label>
              <Controller
                control={control}
                name="paidAmount"
                render={({ field }) => (
                  <CurrencyInput
                    id="debt-paid"
                    value={field.value}
                    onChange={(v) => field.onChange(Number.isNaN(v) ? 0 : v)}
                    onBlur={field.onBlur}
                    placeholder="0"
                  />
                )}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="debt-due">Jatuh Tempo (Opsional)</Label>
              <Input id="debt-due" type="date" {...register('dueDate')} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="debt-notes">Catatan (Opsional)</Label>
            <Textarea
              id="debt-notes"
              placeholder="Nomor rekening atau keterangan tambahan..."
              {...register('notes')}
            />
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
              onClick={() => handleOpenChange(false)}
            >
              Batal
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Menyimpan...' : 'Simpan Catatan'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
