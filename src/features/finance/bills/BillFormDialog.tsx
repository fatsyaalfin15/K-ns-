import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useMemo, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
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
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import type {
  BillCycle,
  BillSubscription,
  PaymentMethod,
  TransactionCategory,
} from '@/domain/models'
import { formatIDR } from '@/lib/formatters'
import { actionPopup } from '@/store/action-popup.store'
import { useFinanceStore } from '@/store/finance.store'
import { toast } from '@/store/toast.store'
import { PAYMENT_METHOD_LABELS } from '../finance-meta'
import { type BillFormValues, billFormSchema } from '../schemas'

interface BillFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  categories: TransactionCategory[]
  editingBill?: BillSubscription | null
}

const CYCLE_LABELS: Record<BillCycle, string> = {
  monthly: 'Bulanan',
  yearly: 'Tahunan',
  weekly: 'Mingguan',
}

export function BillFormDialog({
  open,
  onOpenChange,
  categories,
  editingBill,
}: BillFormDialogProps) {
  const createBill = useFinanceStore((s) => s.createBill)
  const updateBill = useFinanceStore((s) => s.updateBill)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const expenseCategories = useMemo(
    () => categories.filter((c) => c.type === 'expense'),
    [categories],
  )

  const defaultValues = useMemo<BillFormValues>(() => {
    if (editingBill) {
      return {
        title: editingBill.title,
        categoryId: editingBill.categoryId,
        amount: editingBill.amount,
        cycle: editingBill.cycle,
        dueDay: editingBill.dueDay,
        paymentMethod: editingBill.paymentMethod,
        notes: editingBill.notes ?? '',
      }
    }
    const defaultCat =
      expenseCategories.find((c) => c.id === 'cat-subscription') ??
      expenseCategories.find((c) => c.id === 'cat-housing') ??
      expenseCategories[0]
    return {
      title: '',
      categoryId: defaultCat?.id ?? '',
      amount: Number.NaN,
      cycle: 'monthly',
      dueDay: 1,
      paymentMethod: 'bank_transfer',
      notes: '',
    }
  }, [editingBill, expenseCategories])

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<BillFormValues>({
    resolver: zodResolver(billFormSchema),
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

  const onSubmit = async (values: BillFormValues) => {
    setSubmitError(null)
    try {
      if (editingBill) {
        await updateBill(editingBill.id, values)
        toast.success('Tagihan diperbarui', { description: values.title })
        handleOpenChange(false)
      } else {
        await createBill(values)
        handleOpenChange(false)
        actionPopup.added(
          'Tagihan Berhasil Ditambahkan',
          `${values.title} · ${formatIDR(values.amount)}`,
        )
      }
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Gagal menyimpan tagihan.')
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-md max-h-[90dvh] overflow-y-auto">
        <div>
          <DialogTitle>
            {editingBill ? 'Edit Tagihan & Langganan' : 'Tambah Tagihan / Langganan'}
          </DialogTitle>
          <DialogDescription className="mt-1">
            Catat biaya tetap seperti listrik, internet, kos, BPJS, atau layanan streaming.
          </DialogDescription>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="bill-title">Nama Tagihan / Layanan</Label>
            <Input
              id="bill-title"
              placeholder="Mis. Internet WiFi, Listrik PLN, Spotify"
              {...register('title')}
            />
            {errors.title && (
              <p className="text-[11px] text-negative">{errors.title.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="bill-amount">Nominal Tagihan</Label>
            <Controller
              control={control}
              name="amount"
              render={({ field }) => (
                <CurrencyInput
                  id="bill-amount"
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  placeholder="250.000"
                  presets={DEFAULT_TX_PRESETS}
                />
              )}
            />
            {errors.amount && (
              <p className="text-[11px] text-negative">{errors.amount.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="bill-cycle">Siklus Tagihan</Label>
              <Select id="bill-cycle" {...register('cycle')}>
                {(Object.keys(CYCLE_LABELS) as BillCycle[]).map((c) => (
                  <option key={c} value={c}>
                    {CYCLE_LABELS[c]}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="bill-due-day">Tanggal Jatuh Tempo (1–31)</Label>
              <Input
                id="bill-due-day"
                type="number"
                min={1}
                max={31}
                className="num-tabular"
                {...register('dueDay', { valueAsNumber: true })}
              />
              {errors.dueDay && (
                <p className="text-[11px] text-negative">{errors.dueDay.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="bill-cat">Kategori Pengeluaran</Label>
              <Select id="bill-cat" {...register('categoryId')}>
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
              <Label htmlFor="bill-method">Metode Bayar</Label>
              <Select id="bill-method" {...register('paymentMethod')}>
                {(Object.keys(PAYMENT_METHOD_LABELS) as PaymentMethod[]).map((m) => (
                  <option key={m} value={m}>
                    {PAYMENT_METHOD_LABELS[m]}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="bill-notes">Catatan (Opsional)</Label>
            <Textarea
              id="bill-notes"
              placeholder="Nomor pelanggan, ID meteran, atau info pembayaran..."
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
              {isSubmitting
                ? 'Menyimpan...'
                : editingBill
                  ? 'Simpan Perubahan'
                  : 'Tambah Tagihan'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
