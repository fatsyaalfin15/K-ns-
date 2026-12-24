import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { CurrencyInput } from '@/components/shared/CurrencyInput'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import type { DebtRecord } from '@/domain/models'
import { formatIDR } from '@/lib/formatters'
import { useFinanceStore } from '@/store/finance.store'
import { actionPopup } from '@/store/action-popup.store'
import { type DebtPaymentValues, debtPaymentSchema } from '../schemas'

interface DebtPaymentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  debt: DebtRecord | null
}

export function DebtPaymentDialog({
  open,
  onOpenChange,
  debt,
}: DebtPaymentDialogProps) {
  const recordDebtPayment = useFinanceStore((s) => s.recordDebtPayment)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const remaining = debt ? Math.max(0, debt.totalAmount - debt.paidAmount) : 0

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<DebtPaymentValues>({
    resolver: zodResolver(debtPaymentSchema),
    defaultValues: {
      amount: remaining > 0 ? remaining : Number.NaN,
    },
  })

  useEffect(() => {
    if (open && debt) {
      const rem = Math.max(0, debt.totalAmount - debt.paidAmount)
      reset({
        amount: rem > 0 ? rem : Number.NaN,
      })
    }
  }, [open, debt, reset])

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) setSubmitError(null)
    onOpenChange(nextOpen)
  }

  const onSubmit = async (values: DebtPaymentValues) => {
    if (!debt) return
    setSubmitError(null)
    try {
      await recordDebtPayment({
        debtId: debt.id,
        amount: values.amount,
      })
      handleOpenChange(false)
      actionPopup.added(
        debt.direction === 'receivable'
          ? 'Pembayaran Piutang Ditambahkan'
          : 'Pembayaran Utang Ditambahkan',
        `${formatIDR(values.amount)} · ${debt.personName}`,
      )
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Gagal mencatat pembayaran.')
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-md">
        <div>
          <DialogTitle>
            {debt?.direction === 'receivable'
              ? 'Terima Pembayaran Piutang'
              : 'Bayar / Cicil Utang'}
          </DialogTitle>
          <DialogDescription className="mt-1">
            {debt
              ? `${debt.personName} · Sisa ${formatIDR(remaining)}`
              : 'Catat pembayaran sebagian atau pelunasan penuh.'}
          </DialogDescription>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="debt-pay-amount">Nominal Pembayaran</Label>
            <Controller
              control={control}
              name="amount"
              render={({ field }) => (
                <CurrencyInput
                  id="debt-pay-amount"
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  placeholder="350.000"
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
              onClick={() => handleOpenChange(false)}
            >
              Batal
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Menyimpan...' : 'Catat Pembayaran'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
