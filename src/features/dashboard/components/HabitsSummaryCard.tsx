import { Check, Flame } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EmptyState } from '@/components/shared/EmptyState'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import type { Habit } from '@/domain/models'
import { cn } from '@/lib/utils'

interface HabitsSummaryCardProps {
  habits: Habit[]
  todayDate: string
  onToggleHabit: (habitId: string) => void
}

export function HabitsSummaryCard({
  habits,
  todayDate,
  onToggleHabit,
}: HabitsSummaryCardProps) {
  const completedToday = habits.filter((h) => h.completedDates.includes(todayDate)).length
  const totalHabits = habits.length
  const completionPct =
    totalHabits > 0 ? Math.round((completedToday / totalHabits) * 100) : 0
  const topStreak = habits.reduce((max, h) => Math.max(max, h.currentStreak), 0)

  return (
    <Card className="flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-xl bg-orange-500/12 text-orange-600 dark:bg-orange-400/15 dark:text-orange-400">
              <Flame className="size-4" />
            </span>
            <div>
              <CardTitle>Kebiasaan Harian</CardTitle>
              <CardDescription>Check-in rutin &amp; jaga streak</CardDescription>
            </div>
          </div>
          <Badge variant="warning" className="gap-1 num-tabular">
            <Flame className="size-3" />
            {topStreak}h
          </Badge>
        </div>
        <div className="mt-3 flex items-center gap-3">
          <Progress
            value={completionPct}
            indicatorClassName="bg-emerald-500"
            className="flex-1"
          />
          <span className="text-[11px] font-semibold text-muted-foreground num-tabular">
            {completedToday}/{totalHabits}
          </span>
        </div>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col justify-between">
        {habits.length === 0 ? (
          <EmptyState
            icon={Flame}
            title="Belum ada kebiasaan"
            description="Tambahkan kebiasaan harian untuk mulai melacak konsistensi."
            className="py-8"
          />
        ) : (
          <ul className="space-y-2">
            {habits.map((habit) => {
              const isDoneToday = habit.completedDates.includes(todayDate)
              return (
                <li key={habit.id}>
                  <button
                    type="button"
                    onClick={() => onToggleHabit(habit.id)}
                    className={cn(
                      'flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-left transition-all cursor-pointer',
                      isDoneToday
                        ? 'border-emerald-500/30 bg-emerald-500/5'
                        : 'border-border bg-card hover:border-primary/30 hover:bg-muted/30',
                    )}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={cn(
                          'flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors',
                          isDoneToday
                            ? 'border-emerald-500 bg-emerald-500 text-white'
                            : 'border-input bg-background text-transparent',
                        )}
                      >
                        <Check className="size-3 stroke-[2.75]" />
                      </span>
                      <div className="min-w-0">
                        <p
                          className={cn(
                            'truncate text-[13px] font-medium text-foreground',
                            isDoneToday && 'text-muted-foreground',
                          )}
                        >
                          {habit.title}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {habit.category}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0 rounded-lg bg-orange-500/10 px-2 py-0.5 text-[11px] font-semibold text-orange-600 dark:text-orange-400 num-tabular">
                      <Flame className="size-3" />
                      <span>{habit.currentStreak}h</span>
                    </div>
                  </button>
                </li>
              )
            })}
          </ul>
        )}

        <div className="mt-4 flex items-center justify-between border-t border-border/70 pt-3 text-xs">
          <span className="text-muted-foreground">
            Konsistensi {completionPct}%
          </span>
          <Link
            to="/productivity/habits"
            className="font-semibold text-primary transition-opacity hover:opacity-80"
          >
            Semua kebiasaan →
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}
