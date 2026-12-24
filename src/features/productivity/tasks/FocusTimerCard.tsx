import { Coffee, Pause, Play, RotateCcw, Timer } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Select } from '@/components/ui/select'
import type { Task } from '@/domain/models'
import { toLocalDateKey } from '@/domain/utils/streak'
import { cn } from '@/lib/utils'
import {
  BREAK_DURATION_SEC,
  FOCUS_DURATION_SEC,
  useFocusStore,
} from '@/store/focus.store'
import { toast } from '@/store/toast.store'

interface FocusTimerCardProps {
  tasks: Task[]
  onMarkTaskDone: (taskId: string) => Promise<void>
}

function formatClock(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60)
  const secs = totalSeconds % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

export function FocusTimerCard({ tasks, onMarkTaskDone }: FocusTimerCardProps) {
  const mode = useFocusStore((s) => s.mode)
  const remainingSec = useFocusStore((s) => s.remainingSec)
  const isRunning = useFocusStore((s) => s.isRunning)
  const linkedTaskId = useFocusStore((s) => s.linkedTaskId)
  const sessionsToday = useFocusStore((s) => s.sessionsToday)
  const sessionsDate = useFocusStore((s) => s.sessionsDate)
  const setMode = useFocusStore((s) => s.setMode)
  const setLinkedTaskId = useFocusStore((s) => s.setLinkedTaskId)
  const toggleRunning = useFocusStore((s) => s.toggleRunning)
  const reset = useFocusStore((s) => s.reset)
  const tick = useFocusStore((s) => s.tick)

  const [todayKey] = useState(() => toLocalDateKey())
  const activeTasks = tasks.filter((t) => t.status !== 'done')
  const todaySessions = sessionsDate === todayKey ? sessionsToday : 0

  useEffect(() => {
    if (!isRunning) return
    const interval = setInterval(() => {
      const { completedMode } = tick()
      if (completedMode === 'focus') {
        const currentTask = tasks.find((t) => t.id === useFocusStore.getState().linkedTaskId)
        toast.success('Sesi fokus 25 menit selesai!', {
          description: currentTask
            ? `Fokus pada "${currentTask.title}" selesai. Saatnya istirahat 5 menit.`
            : 'Saatnya istirahat singkat 5 menit.',
          action:
            currentTask && currentTask.status !== 'done'
              ? {
                  label: 'Tandai Selesai',
                  onClick: () => onMarkTaskDone(currentTask.id),
                }
              : undefined,
        })
      } else if (completedMode === 'break') {
        toast.info('Waktu istirahat selesai', {
          description: 'Siap memulai sesi fokus berikutnya.',
        })
      }
    }, 1000)
    return () => clearInterval(interval)
  }, [isRunning, tick, tasks, onMarkTaskDone])

  const totalSec = mode === 'focus' ? FOCUS_DURATION_SEC : BREAK_DURATION_SEC
  const progressPct = Math.round(((totalSec - remainingSec) / totalSec) * 100)

  return (
    <Card className="p-4 sm:p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Left: Title + Mode Switch + Task Link */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4 min-w-0 flex-1">
          <div className="flex items-center gap-2.5 shrink-0">
            <span
              className={cn(
                'flex size-10 items-center justify-center rounded-xl',
                mode === 'focus'
                  ? 'bg-indigo-500/12 text-indigo-600 dark:bg-indigo-400/15 dark:text-indigo-400'
                  : 'bg-emerald-500/12 text-emerald-600 dark:bg-emerald-400/15 dark:text-emerald-400',
              )}
            >
              {mode === 'focus' ? (
                <Timer className="size-5" />
              ) : (
                <Coffee className="size-5" />
              )}
            </span>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-foreground">
                  Focus Timer
                </span>
                <Badge variant="secondary" className="num-tabular text-[10px]">
                  {todaySessions} sesi hari ini
                </Badge>
              </div>
              <div className="mt-1 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setMode('focus')}
                  className={cn(
                    'rounded-md px-2 py-0.5 text-[11px] font-medium transition-colors cursor-pointer',
                    mode === 'focus'
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-muted',
                  )}
                >
                  Fokus 25m
                </button>
                <button
                  type="button"
                  onClick={() => setMode('break')}
                  className={cn(
                    'rounded-md px-2 py-0.5 text-[11px] font-medium transition-colors cursor-pointer',
                    mode === 'break'
                      ? 'bg-emerald-600 text-white'
                      : 'text-muted-foreground hover:bg-muted',
                  )}
                >
                  Istirahat 5m
                </button>
              </div>
            </div>
          </div>

          <div className="min-w-0 flex-1 max-w-xs">
            <Select
              value={linkedTaskId}
              onChange={(e) => setLinkedTaskId(e.target.value)}
              className="h-8 text-xs"
              aria-label="Pilih tugas fokus"
            >
              <option value="">Fokus bebas (tanpa tugas terkait)</option>
              {activeTasks.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </Select>
          </div>
        </div>

        {/* Right: Clock + Controls */}
        <div className="flex items-center justify-between gap-4 lg:justify-end shrink-0">
          <div className="font-mono text-2xl font-bold tracking-tight text-foreground num-tabular">
            {formatClock(remainingSec)}
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              size="sm"
              variant={isRunning ? 'secondary' : 'default'}
              onClick={toggleRunning}
              className="h-9 min-w-[92px]"
            >
              {isRunning ? (
                <>
                  <Pause className="size-3.5" />
                  <span>Jeda</span>
                </>
              ) : (
                <>
                  <Play className="size-3.5" />
                  <span>Mulai</span>
                </>
              )}
            </Button>

            <Button
              type="button"
              variant="outline"
              size="icon"
              className="size-9"
              onClick={reset}
              title="Reset timer"
              aria-label="Reset timer"
            >
              <RotateCcw className="size-3.5" />
            </Button>
          </div>
        </div>
      </div>

      <Progress
        value={progressPct}
        indicatorClassName={mode === 'focus' ? 'bg-primary' : 'bg-emerald-500'}
        className="mt-3.5 h-1.5"
      />
    </Card>
  )
}
