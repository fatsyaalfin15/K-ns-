import type { HabitFrequency, TaskPriority, TaskStatus } from '@/domain/models'
import { toLocalDateKey } from '@/domain/utils/streak'

export const TASK_PRIORITY_META: Record<
  TaskPriority,
  { label: string; dotClass: string; badgeVariant: 'outline' | 'warning' | 'negative' }
> = {
  urgent: { label: 'Mendesak', dotClass: 'bg-negative', badgeVariant: 'negative' },
  high: { label: 'Tinggi', dotClass: 'bg-warning', badgeVariant: 'warning' },
  medium: { label: 'Sedang', dotClass: 'bg-foreground/50', badgeVariant: 'outline' },
  low: { label: 'Rendah', dotClass: 'bg-muted-foreground/40', badgeVariant: 'outline' },
}

export const TASK_STATUS_META: Record<
  TaskStatus,
  { label: string; badgeVariant: 'outline' | 'secondary' | 'positive' }
> = {
  todo: { label: 'Belum', badgeVariant: 'outline' },
  in_progress: { label: 'Berjalan', badgeVariant: 'secondary' },
  done: { label: 'Selesai', badgeVariant: 'positive' },
}

export const HABIT_FREQUENCY_LABELS: Record<HabitFrequency, string> = {
  daily: 'Harian',
  weekly: 'Mingguan',
}

export const HABIT_CATEGORY_PRESETS = [
  'Keuangan',
  'Kesehatan',
  'Produktivitas',
  'Pengembangan Diri',
  'Mindfulness',
]

export const PERSONAL_GOAL_CATEGORY_PRESETS = [
  'Pengembangan Diri',
  'Karier & Skill',
  'Kesehatan & Kebugaran',
  'Keluarga & Relasi',
  'Kreativitas',
]

export interface DaySlot {
  dateKey: string
  dayShort: string
  dayNum: number
  isToday: boolean
}

const DAY_SHORTS_ID = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']

export function getLastNDays(count: number, todayKey = toLocalDateKey()): DaySlot[] {
  const [y, m, d] = todayKey.split('-').map(Number)
  const slots: DaySlot[] = []
  for (let i = count - 1; i >= 0; i -= 1) {
    const dt = new Date(y, m - 1, d - i)
    const key = toLocalDateKey(dt)
    slots.push({
      dateKey: key,
      dayShort: DAY_SHORTS_ID[dt.getDay()],
      dayNum: dt.getDate(),
      isToday: key === todayKey,
    })
  }
  return slots
}

/**
 * Returns [mondayKey, sundayKey] for the week containing `anchorKey`.
 */
export function getWeekBounds(anchorKey = toLocalDateKey()): [string, string] {
  const [y, m, d] = anchorKey.split('-').map(Number)
  const dt = new Date(y, m - 1, d)
  const dayOfWeek = dt.getDay() // 0 = Sun, 1 = Mon ...
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek
  const monday = new Date(y, m - 1, d + diffToMonday)
  const sunday = new Date(y, m - 1, d + diffToMonday + 6)
  return [toLocalDateKey(monday), toLocalDateKey(sunday)]
}

export interface CalendarCell {
  dateKey: string
  dayNumber: number
  inCurrentMonth: boolean
  isToday: boolean
}

/**
 * Builds a Monday-first 6-row (42-day) monthly calendar grid.
 */
export function buildMonthCalendarGrid(
  year: number,
  monthIndex: number,
  todayKey = toLocalDateKey(),
): CalendarCell[] {
  const firstOfMonth = new Date(year, monthIndex, 1)
  const firstWeekday = firstOfMonth.getDay() // 0 = Sun, 1 = Mon
  const offsetToMonday = firstWeekday === 0 ? -6 : 1 - firstWeekday

  const cells: CalendarCell[] = []
  for (let i = 0; i < 42; i += 1) {
    const dt = new Date(year, monthIndex, 1 + offsetToMonday + i)
    const key = toLocalDateKey(dt)
    cells.push({
      dateKey: key,
      dayNumber: dt.getDate(),
      inCurrentMonth: dt.getMonth() === monthIndex,
      isToday: key === todayKey,
    })
  }
  return cells
}
