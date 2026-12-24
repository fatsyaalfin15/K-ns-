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
import type { PersonalGoal } from '@/domain/models'
import { toDateInputValue } from '@/lib/formatters'
import { useProductivityStore } from '@/store/productivity.store'
import { actionPopup } from '@/store/action-popup.store'
import { toast } from '@/store/toast.store'
import { PERSONAL_GOAL_CATEGORY_PRESETS } from '../productivity-meta'
import { type PersonalGoalFormValues, personalGoalFormSchema } from '../schemas'

interface PersonalGoalFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  editingGoal?: PersonalGoal | null
}

function defaultTargetDate(): string {
  const d = new Date()
  d.setMonth(d.getMonth() + 3)
  return toDateInputValue(d.toISOString())
}

export function PersonalGoalFormDialog({
  open,
  onOpenChange,
  editingGoal,
}: PersonalGoalFormDialogProps) {
  const createPersonalGoal = useProductivityStore((s) => s.createPersonalGoal)
  const updatePersonalGoal = useProductivityStore((s) => s.updatePersonalGoal)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [fallbackDate] = useState(() => defaultTargetDate())

  const hasMilestones = Boolean(editingGoal && editingGoal.milestones.length > 0)

  const defaultValues = useMemo<PersonalGoalFormValues>(() => {
    if (editingGoal) {
      return {
        title: editingGoal.title,
        category: editingGoal.category,
        targetDate: editingGoal.targetDate,
        progress: editingGoal.progress,
      }
    }
    return {
      title: '',
      category: PERSONAL_GOAL_CATEGORY_PRESETS[0],
      targetDate: fallbackDate,
      progress: 0,
    }
  }, [editingGoal, fallbackDate])

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PersonalGoalFormValues>({
    resolver: zodResolver(personalGoalFormSchema),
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

  const onSubmit = async (values: PersonalGoalFormValues) => {
    setSubmitError(null)
    try {
      if (editingGoal) {
        await updatePersonalGoal(editingGoal.id, values)
        toast.success('Target pribadi diperbarui', { description: values.title })
      } else {
        await createPersonalGoal(values)
        handleOpenChange(false)
        actionPopup.added('Target Pribadi Berhasil Ditambahkan', values.title)
        return
      }
      handleOpenChange(false)
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Gagal menyimpan target pribadi.',
      )
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-md">
        <div>
          <DialogTitle>
            {editingGoal ? 'Edit Target Pribadi' : 'Buat Target Pribadi'}
          </DialogTitle>
          <DialogDescription className="mt-1">
            Pecah target besar Anda menjadi milestone terukur untuk memantau pencapaian.
          </DialogDescription>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="pgoal-title">Nama Target</Label>
            <Input
              id="pgoal-title"
              placeholder="Mis. Lulus sertifikasi Cloud, Lari half marathon"
              {...register('title')}
            />
            {errors.title && (
              <p className="text-[11px] text-negative">{errors.title.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="pgoal-category">Kategori</Label>
            <Select id="pgoal-category" {...register('category')}>
              {PERSONAL_GOAL_CATEGORY_PRESETS.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </Select>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="pgoal-date">Tenggat Target</Label>
              <Input id="pgoal-date" type="date" {...register('targetDate')} />
              {errors.targetDate && (
                <p className="text-[11px] text-negative">
                  {errors.targetDate.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pgoal-progress">Progres Manual (%)</Label>
              <Input
                id="pgoal-progress"
                type="number"
                min={0}
                max={100}
                disabled={hasMilestones}
                className="num-tabular"
                {...register('progress', { valueAsNumber: true })}
              />
              {hasMilestones ? (
                <p className="text-[10px] text-muted-foreground">
                  Dihitung otomatis dari milestone.
                </p>
              ) : errors.progress ? (
                <p className="text-[11px] text-negative">{errors.progress.message}</p>
              ) : null}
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
