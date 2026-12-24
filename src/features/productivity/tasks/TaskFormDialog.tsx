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
import { Textarea } from '@/components/ui/textarea'
import type { Task, TaskPriority, TaskStatus } from '@/domain/models'
import { toLocalDateKey } from '@/domain/utils/streak'
import { useProductivityStore } from '@/store/productivity.store'
import { actionPopup } from '@/store/action-popup.store'
import { toast } from '@/store/toast.store'
import { TASK_PRIORITY_META, TASK_STATUS_META } from '../productivity-meta'
import { type TaskFormValues, taskFormSchema } from '../schemas'

interface TaskFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  editingTask?: Task | null
  defaultDueDate?: string
}

const PRIORITIES: TaskPriority[] = ['urgent', 'high', 'medium', 'low']
const STATUSES: TaskStatus[] = ['todo', 'in_progress', 'done']

export function TaskFormDialog({
  open,
  onOpenChange,
  editingTask,
  defaultDueDate,
}: TaskFormDialogProps) {
  const createTask = useProductivityStore((s) => s.createTask)
  const updateTask = useProductivityStore((s) => s.updateTask)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [todayKey] = useState(() => toLocalDateKey())

  const defaultValues = useMemo<TaskFormValues>(() => {
    if (editingTask) {
      return {
        title: editingTask.title,
        description: editingTask.description ?? '',
        priority: editingTask.priority,
        status: editingTask.status,
        dueDate: editingTask.dueDate ?? '',
        dueTime: editingTask.dueTime ?? '',
        tagsText: editingTask.tags.join(', '),
      }
    }
    return {
      title: '',
      description: '',
      priority: 'medium',
      status: 'todo',
      dueDate: defaultDueDate ?? todayKey,
      dueTime: '',
      tagsText: '',
    }
  }, [editingTask, defaultDueDate, todayKey])

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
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

  const onSubmit = async (values: TaskFormValues) => {
    setSubmitError(null)
    try {
      const tags = (values.tagsText ?? '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)

      const payload = {
        title: values.title,
        description: values.description,
        priority: values.priority,
        status: values.status,
        dueDate: values.dueDate || undefined,
        dueTime: values.dueTime || undefined,
        tags,
      }

      if (editingTask) {
        await updateTask(editingTask.id, payload)
        toast.success('Tugas diperbarui', { description: values.title })
      } else {
        await createTask(payload)
        handleOpenChange(false)
        actionPopup.added('Tugas Berhasil Ditambahkan', values.title)
        return
      }
      handleOpenChange(false)
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Gagal menyimpan tugas.')
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-md max-h-[90dvh] overflow-y-auto">
        <div>
          <DialogTitle>{editingTask ? 'Edit Tugas' : 'Tambah Tugas Baru'}</DialogTitle>
          <DialogDescription className="mt-1">
            Atur prioritas, tenggat waktu, dan label untuk menjaga fokus harian Anda.
          </DialogDescription>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="task-title">Judul Tugas</Label>
            <Input
              id="task-title"
              placeholder="Mis. Finalisasi laporan bulanan"
              {...register('title')}
            />
            {errors.title && (
              <p className="text-[11px] text-negative">{errors.title.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="task-desc">Deskripsi (Opsional)</Label>
            <Textarea
              id="task-desc"
              placeholder="Detail singkat atau langkah pengerjaan..."
              {...register('description')}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="task-priority">Prioritas</Label>
              <Select id="task-priority" {...register('priority')}>
                {PRIORITIES.map((key) => (
                  <option key={key} value={key}>
                    {TASK_PRIORITY_META[key].label}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="task-status">Status</Label>
              <Select id="task-status" {...register('status')}>
                {STATUSES.map((key) => (
                  <option key={key} value={key}>
                    {TASK_STATUS_META[key].label}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="task-date">Tenggat Tanggal</Label>
              <Input id="task-date" type="date" {...register('dueDate')} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="task-time">Jam (Opsional)</Label>
              <Input id="task-time" type="time" {...register('dueTime')} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="task-tags">Label (pisahkan dengan koma)</Label>
            <Input
              id="task-tags"
              placeholder="Mis. Pekerjaan, Keuangan, Pribadi"
              {...register('tagsText')}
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
                : editingTask
                  ? 'Simpan Perubahan'
                  : 'Tambah Tugas'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
