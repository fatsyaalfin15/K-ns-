import {
  Calendar,
  Check,
  Flame,
  Pencil,
  Plus,
  Target,
  Trash2,
  Trophy,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { EmptyState } from '@/components/shared/EmptyState'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { Habit, PersonalGoal } from '@/domain/models'
import { toLocalDateKey } from '@/domain/utils/streak'
import { formatDateShort } from '@/lib/formatters'
import { cn } from '@/lib/utils'
import { useProductivityStore } from '@/store/productivity.store'
import { actionPopup } from '@/store/action-popup.store'
import { getLastNDays, HABIT_FREQUENCY_LABELS } from '../productivity-meta'
import { HabitFormDialog } from './HabitFormDialog'
import { PersonalGoalFormDialog } from './PersonalGoalFormDialog'

export function HabitsPage() {
  const habits = useProductivityStore((s) => s.habits)
  const personalGoals = useProductivityStore((s) => s.personalGoals)
  const loadProductivity = useProductivityStore((s) => s.loadProductivity)
  const toggleHabitDate = useProductivityStore((s) => s.toggleHabitDate)
  const deleteHabit = useProductivityStore((s) => s.deleteHabit)
  const addMilestone = useProductivityStore((s) => s.addMilestone)
  const toggleMilestone = useProductivityStore((s) => s.toggleMilestone)
  const deleteMilestone = useProductivityStore((s) => s.deleteMilestone)
  const deletePersonalGoal = useProductivityStore((s) => s.deletePersonalGoal)

  const [todayKey] = useState(() => toLocalDateKey())
  const last7Days = useMemo(() => getLastNDays(7, todayKey), [todayKey])

  const [activeTab, setActiveTab] = useState<'habits' | 'goals'>('habits')
  const [habitDialogOpen, setHabitDialogOpen] = useState(false)
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null)

  const [goalDialogOpen, setGoalDialogOpen] = useState(false)
  const [editingGoal, setEditingGoal] = useState<PersonalGoal | null>(null)
  const [milestoneDrafts, setMilestoneDrafts] = useState<Record<string, string>>({})

  useEffect(() => {
    void loadProductivity()
  }, [loadProductivity])

  const habitStats = useMemo(() => {
    const doneToday = habits.filter((h) => h.completedDates.includes(todayKey)).length
    const topStreak = habits.reduce((m, h) => Math.max(m, h.currentStreak), 0)
    const bestEver = habits.reduce((m, h) => Math.max(m, h.bestStreak), 0)

    const totalSlots = habits.length * last7Days.length
    let filledSlots = 0
    for (const habit of habits) {
      const set = new Set(habit.completedDates)
      for (const slot of last7Days) {
        if (set.has(slot.dateKey)) filledSlots += 1
      }
    }
    const weeklyConsistency =
      totalSlots > 0 ? Math.round((filledSlots / totalSlots) * 100) : 0

    return { doneToday, topStreak, bestEver, weeklyConsistency }
  }, [habits, todayKey, last7Days])

  const goalStats = useMemo(() => {
    const total = personalGoals.length
    const avgProgress =
      total > 0
        ? Math.round(
            personalGoals.reduce((sum, g) => sum + g.progress, 0) / total,
          )
        : 0
    const allMilestones = personalGoals.flatMap((g) => g.milestones)
    const doneMilestones = allMilestones.filter((m) => m.isCompleted).length
    return {
      total,
      avgProgress,
      doneMilestones,
      totalMilestones: allMilestones.length,
    }
  }, [personalGoals])

  const handleAddMilestone = async (goalId: string) => {
    const text = (milestoneDrafts[goalId] ?? '').trim()
    if (!text) return
    await addMilestone(goalId, text)
    setMilestoneDrafts((prev) => ({ ...prev, [goalId]: '' }))
    actionPopup.added('Milestone Berhasil Ditambahkan', text)
  }

  const handleDeleteHabit = async (habit: Habit) => {
    await deleteHabit(habit.id)
    actionPopup.deleted('Kebiasaan Berhasil Dihapus', {
      description: habit.title,
    })
  }

  const handleDeletePersonalGoal = async (goal: PersonalGoal) => {
    await deletePersonalGoal(goal.id)
    actionPopup.deleted('Target Pribadi Berhasil Dihapus', {
      description: goal.title,
    })
  }

  const handleDeleteMilestone = async (goalId: string, milestoneId: string, title: string) => {
    await deleteMilestone(goalId, milestoneId)
    actionPopup.deleted('Milestone Berhasil Dihapus', {
      description: title,
    })
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-foreground sm:text-xl">
            Kebiasaan &amp; Target Pribadi
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground sm:text-[13px]">
            Lacak konsistensi kebiasaan harian dengan streak serta kelola milestone target pribadi.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {activeTab === 'habits' ? (
            <Button
              type="button"
              size="sm"
              onClick={() => {
                setEditingHabit(null)
                setHabitDialogOpen(true)
              }}
            >
              <Plus className="size-3.5" />
              <span>Tambah Kebiasaan</span>
            </Button>
          ) : (
            <Button
              type="button"
              size="sm"
              onClick={() => {
                setEditingGoal(null)
                setGoalDialogOpen(true)
              }}
            >
              <Plus className="size-3.5" />
              <span>Tambah Target Pribadi</span>
            </Button>
          )}
        </div>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={(v) => setActiveTab(v as 'habits' | 'goals')}
      >
        <TabsList>
          <TabsTrigger value="habits" className="gap-1.5">
            <Flame className="size-3.5" />
            <span>Habit Tracker ({habits.length})</span>
          </TabsTrigger>
          <TabsTrigger value="goals" className="gap-1.5">
            <Target className="size-3.5" />
            <span>Target Pribadi ({personalGoals.length})</span>
          </TabsTrigger>
        </TabsList>

        {/* HABIT TRACKER TAB */}
        <TabsContent value="habits" className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Card className="p-4">
              <span className="text-xs font-medium text-muted-foreground">
                Selesai Hari Ini
              </span>
              <p className="mt-1.5 text-xl font-semibold text-foreground num-tabular">
                {habitStats.doneToday}/{habits.length}
              </p>
            </Card>
            <Card className="p-4">
              <span className="text-xs font-medium text-muted-foreground">
                Streak Aktif Tertinggi
              </span>
              <div className="mt-1.5 flex items-baseline gap-2">
                <p className="text-xl font-semibold text-foreground num-tabular">
                  {habitStats.topStreak} hari
                </p>
                <span className="text-xs text-muted-foreground num-tabular">
                  (rekor {habitStats.bestEver}h)
                </span>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-muted-foreground">
                  Konsistensi 7 Hari
                </span>
                <span className="font-semibold text-foreground num-tabular">
                  {habitStats.weeklyConsistency}%
                </span>
              </div>
              <Progress
                value={habitStats.weeklyConsistency}
                indicatorClassName="bg-positive"
                className="mt-3"
              />
            </Card>
          </div>

          {habits.length === 0 ? (
            <EmptyState
              icon={Flame}
              title="Belum ada kebiasaan"
              description="Buat kebiasaan harian atau mingguan untuk mulai membangun streak konsistensi."
              action={
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    setEditingHabit(null)
                    setHabitDialogOpen(true)
                  }}
                >
                  <Plus className="size-3.5" />
                  Buat Kebiasaan Pertama
                </Button>
              }
            />
          ) : (
            <div className="space-y-3">
              {habits.map((habit) => {
                const dateSet = new Set(habit.completedDates)
                const doneThisWeek = last7Days.filter((s) =>
                  dateSet.has(s.dateKey),
                ).length

                return (
                  <Card key={habit.id} className="p-4 sm:p-5">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                      {/* Left: Habit Info */}
                      <div className="min-w-0 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-semibold text-foreground">
                            {habit.title}
                          </h3>
                          <Badge variant="secondary">{habit.category}</Badge>
                          <Badge variant="outline">
                            {HABIT_FREQUENCY_LABELS[habit.frequency]}
                          </Badge>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground num-tabular">
                          <span className="inline-flex items-center gap-1 font-medium text-foreground">
                            <Flame
                              className={cn(
                                'size-3.5',
                                habit.currentStreak > 0
                                  ? 'text-warning'
                                  : 'text-muted-foreground',
                              )}
                            />
                            Streak {habit.currentStreak} hari
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Trophy className="size-3" />
                            Rekor {habit.bestStreak}h
                          </span>
                          <span>{doneThisWeek}/7 hari terakhir</span>
                        </div>
                      </div>

                      {/* Right: 7-Day Interactive Check-in Grid + Actions */}
                      <div className="flex flex-wrap items-center justify-between gap-3 lg:justify-end">
                        <div className="flex items-center gap-1.5">
                          {last7Days.map((slot) => {
                            const checked = dateSet.has(slot.dateKey)
                            return (
                              <button
                                key={slot.dateKey}
                                type="button"
                                onClick={() =>
                                  void toggleHabitDate(habit.id, slot.dateKey)
                                }
                                title={`${slot.dayShort}, ${slot.dayNum}`}
                                className={cn(
                                  'flex flex-col items-center justify-center rounded-lg border px-2 py-1.5 text-[10px] transition-colors cursor-pointer min-w-[38px]',
                                  checked
                                    ? 'border-positive bg-positive text-white'
                                    : slot.isToday
                                      ? 'border-foreground/50 bg-background text-foreground hover:bg-muted/60'
                                      : 'border-border bg-card text-muted-foreground hover:bg-muted/40',
                                )}
                              >
                                <span className="leading-none opacity-80">
                                  {slot.dayShort}
                                </span>
                                <span className="mt-1 flex size-4 items-center justify-center font-semibold num-tabular">
                                  {checked ? (
                                    <Check className="size-3 stroke-[2.75]" />
                                  ) : (
                                    slot.dayNum
                                  )}
                                </span>
                              </button>
                            )
                          })}
                        </div>

                        <div className="flex items-center gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setEditingHabit(habit)
                              setHabitDialogOpen(true)
                            }}
                            aria-label="Edit kebiasaan"
                          >
                            <Pencil className="size-3.5" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => void handleDeleteHabit(habit)}
                            aria-label="Hapus kebiasaan"
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Card>
                )
              })}
            </div>
          )}
        </TabsContent>

        {/* PERSONAL GOALS & MILESTONES TAB */}
        <TabsContent value="goals" className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Card className="p-4">
              <span className="text-xs font-medium text-muted-foreground">
                Target Pribadi Aktif
              </span>
              <p className="mt-1.5 text-xl font-semibold text-foreground num-tabular">
                {goalStats.total}
              </p>
            </Card>
            <Card className="p-4">
              <span className="text-xs font-medium text-muted-foreground">
                Milestone Selesai
              </span>
              <p className="mt-1.5 text-xl font-semibold text-foreground num-tabular">
                {goalStats.doneMilestones}/{goalStats.totalMilestones}
              </p>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-muted-foreground">
                  Rata-rata Progres
                </span>
                <span className="font-semibold text-foreground num-tabular">
                  {goalStats.avgProgress}%
                </span>
              </div>
              <Progress value={goalStats.avgProgress} className="mt-3" />
            </Card>
          </div>

          {personalGoals.length === 0 ? (
            <EmptyState
              icon={Target}
              title="Belum ada target pribadi"
              description="Tetapkan target pengembangan diri, karier, atau kesehatan lengkap dengan milestone bertahap."
              action={
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    setEditingGoal(null)
                    setGoalDialogOpen(true)
                  }}
                >
                  <Plus className="size-3.5" />
                  Buat Target Pribadi Pertama
                </Button>
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {personalGoals.map((goal) => {
                const draft = milestoneDrafts[goal.id] ?? ''
                return (
                  <Card key={goal.id} className="flex flex-col justify-between p-5">
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm font-semibold text-foreground">
                              {goal.title}
                            </h3>
                            <Badge variant="secondary">{goal.category}</Badge>
                          </div>
                          <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                            <Calendar className="size-3" />
                            Target {formatDateShort(goal.targetDate)}{' '}
                            {new Date(goal.targetDate).getFullYear()}
                          </p>
                        </div>

                        <div className="flex items-center gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setEditingGoal(goal)
                              setGoalDialogOpen(true)
                            }}
                            aria-label="Edit target pribadi"
                          >
                            <Pencil className="size-3.5" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => void handleDeletePersonalGoal(goal)}
                            aria-label="Hapus target pribadi"
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                      </div>

                      <div>
                        <div className="mb-1.5 flex items-center justify-between text-xs">
                          <span className="text-muted-foreground">Progres</span>
                          <span className="font-semibold text-foreground num-tabular">
                            {goal.progress}%
                          </span>
                        </div>
                        <Progress
                          value={goal.progress}
                          indicatorClassName={
                            goal.progress >= 100 ? 'bg-positive' : 'bg-violet-500'
                          }
                          className="h-2"
                        />
                      </div>

                      {/* Milestones List */}
                      <div className="space-y-2 border-t border-border pt-3">
                        <p className="text-[11px] font-medium text-muted-foreground">
                          Milestone ({goal.milestones.filter((m) => m.isCompleted).length}/
                          {goal.milestones.length})
                        </p>

                        {goal.milestones.length === 0 ? (
                          <p className="text-xs text-muted-foreground/80">
                            Belum ada milestone. Tambahkan langkah pertama di bawah.
                          </p>
                        ) : (
                          <ul className="space-y-1.5">
                            {goal.milestones.map((ms) => (
                              <li
                                key={ms.id}
                                className="group flex items-center justify-between gap-2 rounded-md px-1.5 py-1 hover:bg-muted/40"
                              >
                                <label className="flex items-center gap-2 min-w-0 flex-1 cursor-pointer">
                                  <Checkbox
                                    checked={ms.isCompleted}
                                    onCheckedChange={() =>
                                      void toggleMilestone(goal.id, ms.id)
                                    }
                                  />
                                  <span
                                    className={cn(
                                      'truncate text-xs text-foreground',
                                      ms.isCompleted &&
                                        'line-through text-muted-foreground',
                                    )}
                                  >
                                    {ms.title}
                                  </span>
                                </label>
                                <button
                                  type="button"
                                  onClick={() =>
                                    void handleDeleteMilestone(goal.id, ms.id, ms.title)
                                  }
                                  aria-label="Hapus milestone"
                                  className="rounded p-1 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 hover:text-foreground cursor-pointer"
                                >
                                  <X className="size-3" />
                                </button>
                              </li>
                            ))}
                          </ul>
                        )}

                        {/* Inline Add Milestone */}
                        <form
                          onSubmit={(e) => {
                            e.preventDefault()
                            void handleAddMilestone(goal.id)
                          }}
                          className="flex items-center gap-2 pt-1"
                        >
                          <Input
                            value={draft}
                            onChange={(e) =>
                              setMilestoneDrafts((prev) => ({
                                ...prev,
                                [goal.id]: e.target.value,
                              }))
                            }
                            placeholder="Tambah milestone baru..."
                            className="h-8 text-xs"
                          />
                          <Button
                            type="submit"
                            variant="outline"
                            size="sm"
                            disabled={!draft.trim()}
                            className="h-8 shrink-0"
                          >
                            <Plus className="size-3.5" />
                          </Button>
                        </form>
                      </div>
                    </div>
                  </Card>
                )
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <HabitFormDialog
        open={habitDialogOpen}
        onOpenChange={setHabitDialogOpen}
        editingHabit={editingHabit}
      />

      <PersonalGoalFormDialog
        open={goalDialogOpen}
        onOpenChange={setGoalDialogOpen}
        editingGoal={editingGoal}
      />
    </div>
  )
}
