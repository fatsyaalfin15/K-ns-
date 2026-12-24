import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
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
import type { Habit, HabitFrequency } from '@/domain/models'
import { useProductivityStore } from '@/store/productivity.store'
import { actionPopup } from '@/store/action-popup.store'
import { toast } from '@/store/toast.store'
import { HABIT_CATEGORY_PRESETS, HABIT_FREQUENCY_LABELS } from '../productivity-meta'
import { type HabitFormValues, habitFormSchema } from '../schemas'

interface HabitFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  editingHabit?: Habit | null
}

const FREQUENCIES: HabitFrequency[] = ['daily', 'weekly']

export function HabitFormDialog({
  open,
  onOpenChange,
  editingHabit,
}: HabitFormDialogProps) {
  const createHabit = useProductivityStore((s) => s.createHabit)
  const updateHabit = useProductivityStore((s) => s.updateHabit)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const defaultValues = useMemo<HabitFormValues>(() => {
    if (editingHabit) {
      return {
        title: editingHabit.title,
        category: editingHabit.category,
        frequency: editingHabit.frequency,
        targetPerPeriod: editingHabit.targetPerPeriod,
      }
    }
    return {
      title: '',
      category: HABIT_CATEGORY_PRESETS[0],
      frequency: 'daily',
      targetPerPeriod: 1,
    }
  }, [editingHabit])

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<HabitFormValues>({
    resolver: zodResolver(habitFormSchema),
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

  const onSubmit = async (values: HabitFormValues) => {
    setSubmitError(null)
    try {
      if (editingHabit) {
        await updateHabit(editingHabit.id, values)
        toast.success('Kebiasaan diperbarui', { description: values.title })
      } else {
        await createHabit(values)
        handleOpenChange(false)
        actionPopup.added('Kebiasaan Berhasil Ditambahkan', values.title)
        return
      }
      handleOpenChange(false)
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Gagal menyimpan kebiasaan.')
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-md">
        <div>
          <DialogTitle>
            {editingHabit ? 'Edit Kebiasaan' : 'Tambah Kebiasaan Baru'}
          </DialogTitle>
          <DialogDescription className="mt-1">
            Bangun konsistensi harian dengan pelacakan streak otomatis.
          </DialogDescription>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="habit-title">Nama Kebiasaan</Label>
            <Input
              id="habit-title"
              placeholder="Mis. Olahraga 30 menit, Baca buku 20 halaman"
              {...register('title')}
            />
            {errors.title && (
              <p className="text-[11px] text-negative">{errors.title.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="habit-category">Kategori</Label>
            <Select id="habit-category" {...register('category')}>
              {HABIT_CATEGORY_PRESETS.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </Select>
            {errors.category && (
              <p className="text-[11px] text-negative">{errors.category.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="habit-freq">Frekuensi</Label>
              <Select id="habit-freq" {...register('frequency')}>
                {FREQUENCIES.map((freq) => (
                  <option key={freq} value={freq}>
                    {HABIT_FREQUENCY_LABELS[freq]}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="habit-target">Target / Periode</Label>
              <Input
                id="habit-target"
                type="number"
                min={1}
                max={7}
                className="num-tabular"
                {...register('targetPerPeriod', { valueAsNumber: true })}
              />
              {errors.targetPerPeriod && (
                <p className="text-[11px] text-negative">
                  {errors.targetPerPeriod.message}
                </p>
              )}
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
              onClick={() => handleOpenChange(false)}
            >
              Batal
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? 'Menyimpan...'
                : editingHabit
                  ? 'Simpan Perubahan'
                  : 'Tambah Kebiasaan'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
