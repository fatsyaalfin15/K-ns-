import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useMemo, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { z } from 'zod'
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
import type { JournalEntry } from '@/domain/models'
import { toLocalDateKey } from '@/domain/utils/streak'
import { cn } from '@/lib/utils'
import { actionPopup } from '@/store/action-popup.store'
import { useProductivityStore } from '@/store/productivity.store'
import { toast } from '@/store/toast.store'
import { MOOD_META, MOODS } from './journal-meta'

const journalFormSchema = z.object({
  date: z.string().min(1, 'Pilih tanggal'),
  title: z.string().trim().min(2, 'Judul catatan minimal 2 karakter').max(100),
  mood: z.enum(['great', 'good', 'neutral', 'stressed', 'tired']),
  content: z.string().trim().min(4, 'Tuliskan minimal beberapa kata refleksi').max(2000),
  gratitude: z.string().max(400).optional(),
  financialNote: z.string().max(400).optional(),
  tagsText: z.string().max(120).optional(),
})

type JournalFormValues = z.infer<typeof journalFormSchema>

interface JournalFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  editingEntry?: JournalEntry | null
}

export function JournalFormDialog({
  open,
  onOpenChange,
  editingEntry,
}: JournalFormDialogProps) {
  const createJournalEntry = useProductivityStore((s) => s.createJournalEntry)
  const updateJournalEntry = useProductivityStore((s) => s.updateJournalEntry)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [todayKey] = useState(() => toLocalDateKey())

  const defaultValues = useMemo<JournalFormValues>(() => {
    if (editingEntry) {
      return {
        date: editingEntry.date,
        title: editingEntry.title,
        mood: editingEntry.mood,
        content: editingEntry.content,
        gratitude: editingEntry.gratitude ?? '',
        financialNote: editingEntry.financialNote ?? '',
        tagsText: editingEntry.tags.join(', '),
      }
    }
    return {
      date: todayKey,
      title: '',
      mood: 'good',
      content: '',
      gratitude: '',
      financialNote: '',
      tagsText: '',
    }
  }, [editingEntry, todayKey])

  const {
    register,
    control,
    setValue,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<JournalFormValues>({
    resolver: zodResolver(journalFormSchema),
    defaultValues,
  })

  useEffect(() => {
    if (open) {
      reset(defaultValues)
    }
  }, [open, reset, defaultValues])

  const selectedMood = useWatch({ control, name: 'mood' })

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) setSubmitError(null)
    onOpenChange(nextOpen)
  }

  const onSubmit = async (values: JournalFormValues) => {
    setSubmitError(null)
    try {
      const tags = (values.tagsText ?? '')
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)

      const payload = {
        date: values.date,
        title: values.title,
        mood: values.mood,
        content: values.content,
        gratitude: values.gratitude,
        financialNote: values.financialNote,
        tags,
      }

      if (editingEntry) {
        await updateJournalEntry(editingEntry.id, payload)
        toast.success('Catatan jurnal diperbarui', { description: values.title })
        handleOpenChange(false)
      } else {
        await createJournalEntry(payload)
        handleOpenChange(false)
        actionPopup.added('Jurnal Berhasil Ditambahkan', values.title)
      }
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Gagal menyimpan jurnal.')
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-lg max-h-[90dvh] overflow-y-auto">
        <div>
          <DialogTitle>
            {editingEntry ? 'Edit Catatan Jurnal' : 'Tulis Jurnal Harian'}
          </DialogTitle>
          <DialogDescription className="mt-1">
            Refleksikan perasaan, hal yang disyukuri, dan evaluasi pengeluaran Anda hari ini.
          </DialogDescription>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Suasana Hati (Mood)</Label>
            <div className="grid grid-cols-5 gap-1.5">
              {MOODS.map((moodKey) => {
                const meta = MOOD_META[moodKey]
                const active = selectedMood === moodKey
                return (
                  <button
                    key={moodKey}
                    type="button"
                    onClick={() => setValue('mood', moodKey)}
                    className={cn(
                      'flex flex-col items-center gap-1 rounded-xl border px-1.5 py-2 text-[10px] font-medium transition-all cursor-pointer',
                      active
                        ? 'border-primary bg-primary/10 text-foreground ring-1 ring-primary'
                        : 'border-border bg-card text-muted-foreground hover:bg-muted/40',
                    )}
                  >
                    <span className="text-lg leading-none">{meta.emoji}</span>
                    <span className="truncate max-w-full">{meta.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="jrn-title">Judul Singkat</Label>
              <Input
                id="jrn-title"
                placeholder="Mis. Hari produktif & hemat makan di rumah"
                {...register('title')}
              />
              {errors.title && (
                <p className="text-[11px] text-negative">{errors.title.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="jrn-date">Tanggal</Label>
              <Input id="jrn-date" type="date" {...register('date')} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="jrn-content">Cerita / Refleksi Hari Ini</Label>
            <Textarea
              id="jrn-content"
              rows={4}
              placeholder="Apa yang terjadi hari ini? Pelajaran atau ide apa yang ingin diingat?"
              {...register('content')}
            />
            {errors.content && (
              <p className="text-[11px] text-negative">{errors.content.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="jrn-gratitude">Hal yang Disyukuri (Opsional)</Label>
              <Textarea
                id="jrn-gratitude"
                rows={2}
                placeholder="Mis. Sehat, proyek lancar, keluarga baik..."
                {...register('gratitude')}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="jrn-fin">Evaluasi Keuangan Hari Ini (Opsional)</Label>
              <Textarea
                id="jrn-fin"
                rows={2}
                placeholder="Mis. Berhasil tahan jajan kopi di luar..."
                {...register('financialNote')}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="jrn-tags">Label / Tag (pisahkan dengan koma)</Label>
            <Input
              id="jrn-tags"
              placeholder="Mis. Refleksi, Hemat, Kerja"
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
                : editingEntry
                  ? 'Simpan Perubahan'
                  : 'Simpan Jurnal'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
