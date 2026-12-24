import type { JournalMood } from '@/domain/models'

export const MOOD_META: Record<
  JournalMood,
  { emoji: string; label: string; badgeClass: string }
> = {
  great: {
    emoji: '😄',
    label: 'Sangat Baik',
    badgeClass:
      'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
  },
  good: {
    emoji: '🙂',
    label: 'Baik',
    badgeClass: 'bg-sky-500/12 text-sky-700 dark:text-sky-300 border-sky-500/25',
  },
  neutral: {
    emoji: '😐',
    label: 'Biasa Saja',
    badgeClass:
      'bg-slate-500/12 text-slate-700 dark:text-slate-300 border-slate-500/25',
  },
  stressed: {
    emoji: '😣',
    label: 'Stres',
    badgeClass: 'bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/25',
  },
  tired: {
    emoji: '😴',
    label: 'Lelah',
    badgeClass:
      'bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/25',
  },
}

export const MOODS: JournalMood[] = ['great', 'good', 'neutral', 'stressed', 'tired']
