import {
  BookHeart,
  Calendar,
  Flame,
  Heart,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Wallet,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { EmptyState } from '@/components/shared/EmptyState'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import type { JournalEntry, JournalMood } from '@/domain/models'
import { calculateHabitStreaks, toLocalDateKey } from '@/domain/utils/streak'
import { formatDateLong } from '@/lib/formatters'
import { cn } from '@/lib/utils'
import { actionPopup } from '@/store/action-popup.store'
import { useProductivityStore } from '@/store/productivity.store'
import { JournalFormDialog } from './JournalFormDialog'
import { MOOD_META } from './journal-meta'

const MOOD_FILTERS: { key: 'all' | JournalMood; label: string }[] = [
  { key: 'all', label: 'Semua' },
  { key: 'great', label: '😄 Sangat Baik' },
  { key: 'good', label: '🙂 Baik' },
  { key: 'neutral', label: '😐 Biasa' },
  { key: 'stressed', label: '😣 Stres' },
  { key: 'tired', label: '😴 Lelah' },
]

export function JournalPage() {
  const entries = useProductivityStore((s) => s.journalEntries)
  const hasLoaded = useProductivityStore((s) => s.hasLoaded)
  const loadProductivity = useProductivityStore((s) => s.loadProductivity)
  const deleteJournalEntry = useProductivityStore((s) => s.deleteJournalEntry)

  const [todayKey] = useState(() => toLocalDateKey())
  const [search, setSearch] = useState('')
  const [moodFilter, setMoodFilter] = useState<'all' | JournalMood>('all')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingEntry, setEditingEntry] = useState<JournalEntry | null>(null)

  useEffect(() => {
    if (!hasLoaded) {
      void loadProductivity()
    }
  }, [hasLoaded, loadProductivity])

  const stats = useMemo(() => {
    const uniqueDates = Array.from(new Set(entries.map((e) => e.date)))
    const { currentStreak } = calculateHabitStreaks(uniqueDates, todayKey)

    const counts = new Map<JournalMood, number>()
    for (const e of entries) {
      counts.set(e.mood, (counts.get(e.mood) ?? 0) + 1)
    }
    let dominantMood: JournalMood | null = null
    let maxCount = 0
    for (const [m, c] of counts.entries()) {
      if (c > maxCount) {
        maxCount = c
        dominantMood = m
      }
    }

    return { total: entries.length, currentStreak, dominantMood }
  }, [entries, todayKey])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return entries.filter((entry) => {
      if (moodFilter !== 'all' && entry.mood !== moodFilter) return false
      if (q) {
        const hit =
          entry.title.toLowerCase().includes(q) ||
          entry.content.toLowerCase().includes(q) ||
          (entry.gratitude?.toLowerCase().includes(q) ?? false) ||
          (entry.financialNote?.toLowerCase().includes(q) ?? false) ||
          entry.tags.some((t) => t.toLowerCase().includes(q))
        if (!hit) return false
      }
      return true
    })
  }, [entries, search, moodFilter])

  const handleDelete = async (entry: JournalEntry) => {
    await deleteJournalEntry(entry.id)
    actionPopup.deleted('Jurnal Berhasil Dihapus', {
      description: entry.title,
    })
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-foreground sm:text-xl">
            Jurnal Harian &amp; Refleksi
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground sm:text-[13px]">
            Ruang tenang untuk mencatat suasana hati, rasa syukur, dan evaluasi kebiasaan finansial Anda.
          </p>
        </div>

        <Button
          type="button"
          size="sm"
          onClick={() => {
            setEditingEntry(null)
            setDialogOpen(true)
          }}
        >
          <Plus className="size-3.5" />
          <span>Tulis Jurnal</span>
        </Button>
      </div>

      {/* Stats Strip */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">
              Total Catatan
            </span>
            <span className="flex size-8 items-center justify-center rounded-xl bg-fuchsia-500/12 text-fuchsia-600 dark:text-fuchsia-400">
              <BookHeart className="size-4" />
            </span>
          </div>
          <p className="mt-2 text-xl font-bold text-foreground num-tabular">
            {stats.total} catatan
          </p>
        </Card>

        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">
              Streak Menulis
            </span>
            <span className="flex size-8 items-center justify-center rounded-xl bg-orange-500/12 text-orange-600 dark:text-orange-400">
              <Flame className="size-4" />
            </span>
          </div>
          <p className="mt-2 text-xl font-bold text-foreground num-tabular">
            {stats.currentStreak} hari
          </p>
        </Card>

        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">
              Mood Dominan
            </span>
            <span className="flex size-8 items-center justify-center rounded-xl bg-indigo-500/12 text-indigo-600 dark:text-indigo-400">
              <Sparkles className="size-4" />
            </span>
          </div>
          <p className="mt-2 text-xl font-bold text-foreground">
            {stats.dominantMood
              ? `${MOOD_META[stats.dominantMood].emoji} ${MOOD_META[stats.dominantMood].label}`
              : 'Belum ada'}
          </p>
        </Card>
      </div>

      {/* Search & Mood Filter */}
      <Card className="p-3.5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {MOOD_FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => setMoodFilter(f.key)}
                className={cn(
                  'rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer',
                  moodFilter === f.key
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-card text-muted-foreground hover:bg-muted/50 hover:text-foreground',
                )}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="relative lg:w-60">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari isi jurnal atau tag..."
              className="h-8 pl-8 text-xs"
            />
          </div>
        </div>
      </Card>

      {/* Journal Feed */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={BookHeart}
          title={
            entries.length === 0
              ? 'Belum ada catatan jurnal'
              : 'Tidak ada catatan yang cocok'
          }
          description={
            entries.length === 0
              ? 'Mulai tulis refleksi singkat hari ini untuk menjaga kesehatan mental dan kesadaran finansial.'
              : 'Coba ubah filter mood atau kata kunci pencarian.'
          }
          action={
            entries.length === 0 ? (
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  setEditingEntry(null)
                  setDialogOpen(true)
                }}
              >
                <Plus className="size-3.5" />
                Tulis Jurnal Pertama
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((entry) => {
            const mood = MOOD_META[entry.mood]
            return (
              <Card key={entry.id} className="p-5 space-y-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium',
                          mood.badgeClass,
                        )}
                      >
                        <span>{mood.emoji}</span>
                        <span>{mood.label}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                        <Calendar className="size-3" />
                        {formatDateLong(`${entry.date}T12:00:00`)}
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-foreground">
                      {entry.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        setEditingEntry(entry)
                        setDialogOpen(true)
                      }}
                      aria-label="Edit jurnal"
                    >
                      <Pencil className="size-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => void handleDelete(entry)}
                      aria-label="Hapus jurnal"
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </div>

                <p className="whitespace-pre-line text-sm leading-relaxed text-foreground/90">
                  {entry.content}
                </p>

                {(entry.gratitude || entry.financialNote) && (
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {entry.gratitude && (
                      <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] p-3">
                        <p className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                          <Heart className="size-3" />
                          Hal yang Disyukuri
                        </p>
                        <p className="mt-1 text-xs text-foreground/85">
                          {entry.gratitude}
                        </p>
                      </div>
                    )}

                    {entry.financialNote && (
                      <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/[0.06] p-3">
                        <p className="flex items-center gap-1.5 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">
                          <Wallet className="size-3" />
                          Evaluasi Keuangan
                        </p>
                        <p className="mt-1 text-xs text-foreground/85">
                          {entry.financialNote}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {entry.tags.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {entry.tags.map((tag) => (
                      <Badge key={tag} variant="secondary" className="text-[10px]">
                        #{tag}
                      </Badge>
                    ))}
                  </div>
                )}
              </Card>
            )
          })}
        </div>
      )}

      <JournalFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editingEntry={editingEntry}
      />
    </div>
  )
}
