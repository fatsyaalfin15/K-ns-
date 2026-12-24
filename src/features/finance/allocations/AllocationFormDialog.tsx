import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useMemo, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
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
import type { AllocationEnvelope, CategoryColorKey } from '@/domain/models'
import { cn } from '@/lib/utils'
import { actionPopup } from '@/store/action-popup.store'
import { useFinanceStore } from '@/store/finance.store'
import { toast } from '@/store/toast.store'
import { type AllocationFormValues, allocationFormSchema } from '../schemas'

interface AllocationFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  editingEnvelope?: AllocationEnvelope | null
  remainingPct: number
}

const COLOR_OPTIONS: { key: CategoryColorKey; dot: string; label: string }[] = [
  { key: 'indigo', dot: 'bg-indigo-500', label: 'Indigo' },
  { key: 'emerald', dot: 'bg-emerald-500', label: 'Hijau' },
  { key: 'amber', dot: 'bg-amber-500', label: 'Kuning' },
  { key: 'rose', dot: 'bg-rose-500', label: 'Merah' },
  { key: 'sky', dot: 'bg-sky-500', label: 'Biru' },
  { key: 'violet', dot: 'bg-violet-500', label: 'Ungu' },
  { key: 'teal', dot: 'bg-teal-500', label: 'Teal' },
  { key: 'orange', dot: 'bg-orange-500', label: 'Oranye' },
]

export function AllocationFormDialog({
  open,
  onOpenChange,
  editingEnvelope,
  remainingPct,
}: AllocationFormDialogProps) {
  const createAllocation = useFinanceStore((s) => s.createAllocation)
  const updateAllocation = useFinanceStore((s) => s.updateAllocation)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const defaultValues = useMemo<AllocationFormValues>(() => {
    if (editingEnvelope) {
      return {
        name: editingEnvelope.name,
        percentage: editingEnvelope.percentage,
        color: editingEnvelope.color,
        note: editingEnvelope.note ?? '',
      }
    }
    return {
      name: '',
      percentage: remainingPct > 0 ? Math.min(remainingPct, 20) : 10,
      color: 'indigo',
      note: '',
    }
  }, [editingEnvelope, remainingPct])

  const {
    register,
    control,
    setValue,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AllocationFormValues>({
    resolver: zodResolver(allocationFormSchema),
    defaultValues,
  })

  useEffect(() => {
    if (open) {
      reset(defaultValues)
    }
  }, [open, reset, defaultValues])

  const selectedColor = useWatch({ control, name: 'color' })

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) setSubmitError(null)
    onOpenChange(nextOpen)
  }

  const onSubmit = async (values: AllocationFormValues) => {
    setSubmitError(null)
    try {
      if (editingEnvelope) {
        await updateAllocation(editingEnvelope.id, values)
        toast.success('Pos dana diperbarui', { description: values.name })
        handleOpenChange(false)
      } else {
        await createAllocation(values)
        handleOpenChange(false)
        actionPopup.added(
          'Pos Dana Berhasil Ditambahkan',
          `${values.name} · ${values.percentage}%`,
        )
      }
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Gagal menyimpan pos dana.')
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-md">
        <div>
          <DialogTitle>
            {editingEnvelope ? 'Edit Pos Dana' : 'Tambah Pos Alokasi Gaji'}
          </DialogTitle>
          <DialogDescription className="mt-1">
            Bagi persentase pemasukan bulanan Anda ke pos kebutuhan, tabungan, atau gaya hidup.
          </DialogDescription>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="alloc-name">Nama Pos Dana</Label>
            <Input
              id="alloc-name"
              placeholder="Mis. Kebutuhan Pokok, Tabungan & Darurat, Gaya Hidup"
              {...register('name')}
            />
            {errors.name && (
              <p className="text-[11px] text-negative">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="alloc-pct">Persentase Alokasi (%)</Label>
              <span className="text-[11px] text-muted-foreground num-tabular">
                Sisa tersedia: {Math.max(0, remainingPct)}%
              </span>
            </div>
            <Input
              id="alloc-pct"
              type="number"
              min={1}
              max={100}
              className="num-tabular"
              {...register('percentage', { valueAsNumber: true })}
            />
            {errors.percentage && (
              <p className="text-[11px] text-negative">{errors.percentage.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label>Warna Penanda</Label>
            <div className="flex flex-wrap items-center gap-2">
              {COLOR_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setValue('color', opt.key)}
                  title={opt.label}
                  className={cn(
                    'flex size-7 items-center justify-center rounded-full transition-transform cursor-pointer',
                    opt.dot,
                    selectedColor === opt.key
                      ? 'ring-2 ring-offset-2 ring-foreground scale-110'
                      : 'opacity-75 hover:opacity-100',
                  )}
                />
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="alloc-note">Keterangan (Opsional)</Label>
            <Textarea
              id="alloc-note"
              placeholder="Mis. Makan harian, transportasi, listrik & kos..."
              {...register('note')}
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
                : editingEnvelope
                  ? 'Simpan Perubahan'
                  : 'Tambah Pos'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
