import { CheckSquare, Clock } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EmptyState } from '@/components/shared/EmptyState'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Progress } from '@/components/ui/progress'
import type { Task, TaskPriority } from '@/domain/models'
import { cn } from '@/lib/utils'

interface TodayTasksCardProps {
  tasks: Task[]
  onToggleTask: (taskId: string) => void
}

const PRIORITY_META: Record<TaskPriority, { label: string; dotClass: string }> = {
  urgent: { label: 'Mendesak', dotClass: 'bg-rose-500' },
  high: { label: 'Tinggi', dotClass: 'bg-amber-500' },
  medium: { label: 'Sedang', dotClass: 'bg-sky-500' },
  low: { label: 'Rendah', dotClass: 'bg-slate-400' },
}

export function TodayTasksCard({ tasks, onToggleTask }: TodayTasksCardProps) {
  const completedCount = tasks.filter((t) => t.status === 'done').length
  const totalCount = tasks.length
  const completionPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0

  return (
    <Card className="flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-xl bg-sky-500/12 text-sky-600 dark:bg-sky-400/15 dark:text-sky-400">
              <CheckSquare className="size-4" />
            </span>
            <div>
              <CardTitle>Tugas Hari Ini</CardTitle>
              <CardDescription>Centang tugas yang selesai</CardDescription>
            </div>
          </div>
          <Badge variant="secondary" className="num-tabular">
            {completedCount}/{totalCount}
          </Badge>
        </div>
        <Progress
          value={completionPct}
          indicatorClassName="bg-sky-500"
          className="mt-3"
        />
      </CardHeader>

      <CardContent className="flex flex-1 flex-col justify-between">
        {tasks.length === 0 ? (
          <EmptyState
            icon={CheckSquare}
            title="Semua tugas beres"
            description="Belum ada tugas terjadwal untuk hari ini."
            className="py-8"
          />
        ) : (
          <ul className="space-y-1.5">
            {tasks.map((task) => {
              const isDone = task.status === 'done'
              const priority = PRIORITY_META[task.priority]
              return (
                <li key={task.id}>
                  <label
                    className={cn(
                      'flex items-start gap-2.5 rounded-xl border border-transparent px-2.5 py-2 transition-colors hover:border-border hover:bg-muted/40 cursor-pointer',
                      isDone && 'opacity-60',
                    )}
                  >
                    <Checkbox
                      checked={isDone}
                      onCheckedChange={() => onToggleTask(task.id)}
                      className="mt-0.5"
                    />
                    <div className="min-w-0 flex-1">
                      <p
                        className={cn(
                          'text-[13px] font-medium leading-snug text-foreground',
                          isDone && 'line-through text-muted-foreground',
                        )}
                      >
                        {task.title}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <span className={cn('size-1.5 rounded-full', priority.dotClass)} />
                          {priority.label}
                        </span>
                        {task.dueTime && (
                          <span className="inline-flex items-center gap-1 num-tabular">
                            <Clock className="size-3" />
                            {task.dueTime}
                          </span>
                        )}
                      </div>
                    </div>
                  </label>
                </li>
              )
            })}
          </ul>
        )}

        <div className="mt-4 flex items-center justify-between border-t border-border/70 pt-3 text-xs">
          <span className="text-muted-foreground num-tabular">
            Progres {completionPct}%
          </span>
          <Link
            to="/productivity/tasks"
            className="font-semibold text-primary transition-opacity hover:opacity-80"
          >
            Kelola tugas →
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}
