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
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import type {
  TransactionCategory,
  WishlistItem,
  WishlistPriority,
} from '@/domain/models'
import { formatIDR } from '@/lib/formatters'
import { actionPopup } from '@/store/action-popup.store'
import { useFinanceStore } from '@/store/finance.store'
import { toast } from '@/store/toast.store'
import { type WishlistFormValues, wishlistFormSchema } from '../schemas'

interface WishlistFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  categories: TransactionCategory[]
  editingItem?: WishlistItem | null
}

const PRIORITY_LABELS: Record<WishlistPriority, string> = {
  high: 'Tinggi (Butuh segera)',
  medium: 'Sedang (Direncanakan)',
  low: 'Rendah (Opsional)',
}

export function WishlistFormDialog({
  open,
  onOpenChange,
  categories,
  editingItem,
}: WishlistFormDialogProps) {
  const createWishlistItem = useFinanceStore((s) => s.createWishlistItem)
  const updateWishlistItem = useFinanceStore((s) => s.updateWishlistItem)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const expenseCategories = useMemo(
    () => categories.filter((c) => c.type === 'expense'),
    [categories],
  )

  const defaultValues = useMemo<WishlistFormValues>(() => {
    if (editingItem) {
      return {
        title: editingItem.title,
        estimatedPrice: editingItem.estimatedPrice,
        priority: editingItem.priority,
        categoryId: editingItem.categoryId,
        enableCoolOff: Boolean(editingItem.coolOffUntil),
        notes: editingItem.notes ?? '',
      }
    }
    const defaultCat =
      expenseCategories.find((c) => c.id === 'cat-shopping') ?? expenseCategories[0]
    return {
      title: '',
      estimatedPrice: Number.NaN,
      priority: 'medium',
      categoryId: defaultCat?.id ?? '',
      enableCoolOff: true,
      notes: '',
    }
  }, [editingItem, expenseCategories])

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<WishlistFormValues>({
    resolver: zodResolver(wishlistFormSchema),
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

  const onSubmit = async (values: WishlistFormValues) => {
    setSubmitError(null)
    try {
      if (editingItem) {
        await updateWishlistItem(editingItem.id, values)
        toast.success('Wishlist diperbarui', { description: values.title })
        handleOpenChange(false)
      } else {
        await createWishlistItem(values)
        handleOpenChange(false)
        actionPopup.added(
          'Wishlist Berhasil Ditambahkan',
          `${values.title} · ${formatIDR(values.estimatedPrice)}`,
        )
      }
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Gagal menyimpan wishlist.')
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-md max-h-[90dvh] overflow-y-auto">
        <div>
          <DialogTitle>
            {editingItem ? 'Edit Wishlist' : 'Tambah Wishlist Belanja'}
          </DialogTitle>
          <DialogDescription className="mt-1">
            Catat barang yang ingin dibeli agar keputusan belanja lebih bijak dan terencana.
          </DialogDescription>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="wish-title">Nama Barang / Keinginan</Label>
            <Input
              id="wish-title"
              placeholder="Mis. Headphone ANC, Sepatu Lari, Meja Kerja"
              {...register('title')}
            />
            {errors.title && (
              <p className="text-[11px] text-negative">{errors.title.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="wish-price">Estimasi Harga</Label>
            <Controller
              control={control}
              name="estimatedPrice"
              render={({ field }) => (
                <CurrencyInput
                  id="wish-price"
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  placeholder="750.000"
                  presets={DEFAULT_TX_PRESETS}
                />
              )}
            />
            {errors.estimatedPrice && (
              <p className="text-[11px] text-negative">
                {errors.estimatedPrice.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="wish-priority">Prioritas</Label>
              <Select id="wish-priority" {...register('priority')}>
                {(Object.keys(PRIORITY_LABELS) as WishlistPriority[]).map((p) => (
                  <option key={p} value={p}>
                    {PRIORITY_LABELS[p]}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="wish-cat">Kategori Pengeluaran</Label>
              <Select id="wish-cat" {...register('categoryId')}>
                <option value="">Pilih kategori...</option>
                {expenseCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </Select>
              {errors.categoryId && (
                <p className="text-[11px] text-negative">
                  {errors.categoryId.message}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/30 p-3">
            <div>
              <p className="text-xs font-medium text-foreground">
                Aturan Tunggu 48 Jam (Anti-Impulsif)
              </p>
              <p className="text-[11px] text-muted-foreground">
                Beri jeda 2 hari sebelum membeli untuk memastikan barang benar-benar dibutuhkan.
              </p>
            </div>
            <Controller
              control={control}
              name="enableCoolOff"
              render={({ field }) => (
                <Switch checked={field.value} onCheckedChange={field.onChange} />
              )}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="wish-notes">Alasan / Catatan (Opsional)</Label>
            <Textarea
              id="wish-notes"
              placeholder="Kenapa butuh barang ini? Toko atau promo yang diincar..."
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
                : editingItem
                  ? 'Simpan Perubahan'
                  : 'Tambah ke Wishlist'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
