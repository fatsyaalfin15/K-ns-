import {
  Calendar,
  CheckSquare,
  Clock,
  Pencil,
  Plus,
  Search,
  Trash2,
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
import { Select } from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { Task, TaskPriority, TaskStatus } from '@/domain/models'
import { toLocalDateKey } from '@/domain/utils/streak'
import { formatDateShort, formatRelativeDay } from '@/lib/formatters'
import { cn } from '@/lib/utils'
import { useProductivityStore } from '@/store/productivity.store'
import { actionPopup } from '@/store/action-popup.store'
import { toast } from '@/store/toast.store'
import {
  getWeekBounds,
  TASK_PRIORITY_META,
  TASK_STATUS_META,
} from '../productivity-meta'
import { FocusTimerCard } from './FocusTimerCard'
import { TaskFormDialog } from './TaskFormDialog'

type HorizonTab = 'today' | 'week' | 'all' | 'done'

const PRIORITIES: TaskPriority[] = ['urgent', 'high', 'medium', 'low']
const STATUSES: TaskStatus[] = ['todo', 'in_progress', 'done']

export function TasksPage() {
  const tasks = useProductivityStore((s) => s.tasks)
  const loadProductivity = useProductivityStore((s) => s.loadProductivity)
  const createTask = useProductivityStore((s) => s.createTask)
  const toggleTask = useProductivityStore((s) => s.toggleTask)
  const updateTaskStatus = useProductivityStore((s) => s.updateTaskStatus)
  const deleteTask = useProductivityStore((s) => s.deleteTask)

  const [todayKey] = useState(() => toLocalDateKey())
  const [weekStart, weekEnd] = useMemo(() => getWeekBounds(todayKey), [todayKey])

  const [horizon, setHorizon] = useState<HorizonTab>('all')
  const [search, setSearch] = useState('')
  const [priorityFilter, setPriorityFilter] = useState<'' | TaskPriority>('')
  const [statusFilter, setStatusFilter] = useState<'' | TaskStatus>('')

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  useEffect(() => {
    void loadProductivity()
  }, [loadProductivity])

  const metrics = useMemo(() => {
    const total = tasks.length
    const done = tasks.filter((t) => t.status === 'done').length
    const active = total - done
    const urgentOrHigh = tasks.filter(
      (t) => t.status !== 'done' && (t.priority === 'urgent' || t.priority === 'high'),
    ).length
    const dueToday = tasks.filter((t) => t.dueDate === todayKey)
    const doneToday = dueToday.filter((t) => t.status === 'done').length
    const rate = total > 0 ? Math.round((done / total) * 100) : 0
    return {
      total,
      done,
      active,
      urgentOrHigh,
      dueTodayCount: dueToday.length,
      doneToday,
      rate,
    }
  }, [tasks, todayKey])

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase()
    return tasks.filter((task) => {
      if (horizon === 'today') {
        if (task.dueDate !== todayKey) return false
      } else if (horizon === 'week') {
        if (!task.dueDate || task.dueDate < weekStart || task.dueDate > weekEnd) {
          return false
        }
      } else if (horizon === 'done') {
        if (task.status !== 'done') return false
      }

      if (priorityFilter && task.priority !== priorityFilter) return false
      if (statusFilter && task.status !== statusFilter) return false
      if (q) {
        const match =
          task.title.toLowerCase().includes(q) ||
          (task.description?.toLowerCase().includes(q) ?? false) ||
          task.tags.some((tag) => tag.toLowerCase().includes(q))
        if (!match) return false
      }
      return true
    })
  }, [tasks, horizon, todayKey, weekStart, weekEnd, priorityFilter, statusFilter, search])

  const hasActiveFilters =
    search.trim().length > 0 || Boolean(priorityFilter) || Boolean(statusFilter)

  const resetFilters = () => {
    setSearch('')
    setPriorityFilter('')
    setStatusFilter('')
  }

  const handleOpenCreate = () => {
    setEditingTask(null)
    setDialogOpen(true)
  }

  const handleOpenEdit = (task: Task) => {
    setEditingTask(task)
    setDialogOpen(true)
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-foreground sm:text-xl">
            Tugas &amp; Aktivitas
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground sm:text-[13px]">
            Kelola tugas harian dan mingguan berdasarkan prioritas, status, dan tenggat waktu.
          </p>
        </div>

        <Button type="button" size="sm" onClick={handleOpenCreate}>
          <Plus className="size-3.5" />
          <span>Tambah Tugas</span>
        </Button>
      </div>

      {/* Integrated Pomodoro Focus Timer */}
      <FocusTimerCard
        tasks={tasks}
        onMarkTaskDone={async (id) => {
          await updateTaskStatus(id, 'done')
          toast.success('Tugas ditandai selesai')
        }}
      />

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card className="p-4">
          <span className="text-xs font-medium text-muted-foreground">Tugas Aktif</span>
          <p className="mt-1.5 text-xl font-semibold text-foreground num-tabular">
            {metrics.active}
          </p>
        </Card>
        <Card className="p-4">
          <span className="text-xs font-medium text-muted-foreground">Hari Ini</span>
          <p className="mt-1.5 text-xl font-semibold text-foreground num-tabular">
            {metrics.doneToday}/{metrics.dueTodayCount}
          </p>
        </Card>
        <Card className="p-4">
          <span className="text-xs font-medium text-muted-foreground">
            Prioritas Tinggi
          </span>
          <p className="mt-1.5 text-xl font-semibold text-foreground num-tabular">
            {metrics.urgentOrHigh}
          </p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-muted-foreground">Penyelesaian</span>
            <span className="font-semibold text-foreground num-tabular">
              {metrics.rate}%
            </span>
          </div>
          <Progress value={metrics.rate} className="mt-3" />
        </Card>
      </div>

      {/* Horizon Tabs & Filters */}
      <Card className="p-3.5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <Tabs
            value={horizon}
            onValueChange={(v) => setHorizon(v as HorizonTab)}
          >
            <TabsList>
              <TabsTrigger value="all">Semua</TabsTrigger>
              <TabsTrigger value="today">Hari Ini</TabsTrigger>
              <TabsTrigger value="week">Minggu Ini</TabsTrigger>
              <TabsTrigger value="done">Selesai</TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:flex lg:items-center">
            <div className="relative lg:w-52">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari tugas atau label..."
                className="h-8 pl-8 text-xs"
              />
            </div>

            <Select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value as '' | TaskPriority)}
              className="h-8 text-xs lg:w-36"
              aria-label="Filter prioritas"
            >
              <option value="">Semua Prioritas</option>
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {TASK_PRIORITY_META[p].label}
                </option>
              ))}
            </Select>

            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as '' | TaskStatus)}
              className="h-8 text-xs lg:w-36"
              aria-label="Filter status"
            >
              <option value="">Semua Status</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {TASK_STATUS_META[s].label}
                </option>
              ))}
            </Select>

            {hasActiveFilters && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={resetFilters}
                className="h-8 px-2"
              >
                <X className="size-3.5" />
                <span>Reset</span>
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Task List */}
      {filteredTasks.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title={hasActiveFilters ? 'Tidak ada tugas yang cocok' : 'Belum ada tugas'}
          description={
            hasActiveFilters
              ? 'Coba ubah filter atau kata kunci pencarian untuk melihat daftar tugas lain.'
              : 'Tambahkan tugas harian atau mingguan untuk mulai mengatur prioritas Anda.'
          }
          action={
            hasActiveFilters ? (
              <Button type="button" variant="outline" size="sm" onClick={resetFilters}>
                Reset Filter
              </Button>
            ) : (
              <Button type="button" size="sm" onClick={handleOpenCreate}>
                <Plus className="size-3.5" />
                Tambah Tugas Pertama
              </Button>
            )
          }
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="divide-y divide-border">
            {filteredTasks.map((task) => {
              const isDone = task.status === 'done'
              const isOverdue = Boolean(
                !isDone && task.dueDate && task.dueDate < todayKey,
              )
              const priorityMeta = TASK_PRIORITY_META[task.priority]
              const isConfirmingDelete = confirmDeleteId === task.id

              return (
                <div
                  key={task.id}
                  className={cn(
                    'flex flex-col gap-3 px-4 py-3.5 transition-colors hover:bg-muted/30 sm:flex-row sm:items-center sm:justify-between sm:px-5',
                    isDone && 'opacity-70',
                  )}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <Checkbox
                      checked={isDone}
                      onCheckedChange={() => void toggleTask(task.id)}
                      className="mt-0.5"
                      aria-label={`Tandai ${task.title}`}
                    />
                    <div className="min-w-0 space-y-1">
                      <p
                        className={cn(
                          'text-[13px] font-medium leading-snug text-foreground',
                          isDone && 'line-through text-muted-foreground',
                        )}
                      >
                        {task.title}
                      </p>

                      {task.description && (
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {task.description}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <span
                            className={cn('size-1.5 rounded-full', priorityMeta.dotClass)}
                          />
                          {priorityMeta.label}
                        </span>

                        {task.dueDate && (
                          <span
                            className={cn(
                              'inline-flex items-center gap-1 num-tabular',
                              isOverdue && 'font-medium text-negative',
                            )}
                            title={formatDateShort(task.dueDate)}
                          >
                            <Calendar className="size-3" />
                            {isOverdue
                              ? `Terlambat (${formatDateShort(task.dueDate)})`
                              : formatRelativeDay(task.dueDate)}
                          </span>
                        )}

                        {task.dueTime && (
                          <span className="inline-flex items-center gap-1 num-tabular">
                            <Clock className="size-3" />
                            {task.dueTime}
                          </span>
                        )}

                        {task.tags.map((tag) => (
                          <Badge key={tag} variant="secondary" className="text-[10px]">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Right: Inline Status + Actions */}
                  <div className="flex items-center justify-between gap-2 pl-7 sm:justify-end sm:pl-0 shrink-0">
                    <Select
                      value={task.status}
                      onChange={(e) =>
                        void updateTaskStatus(task.id, e.target.value as TaskStatus)
                      }
                      className="h-7 w-28 text-[11px]"
                      aria-label={`Status tugas ${task.title}`}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {TASK_STATUS_META[s].label}
                        </option>
                      ))}
                    </Select>

                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => handleOpenEdit(task)}
                        aria-label="Edit tugas"
                      >
                        <Pencil className="size-3.5" />
                      </Button>

                      {isConfirmingDelete ? (
                        <div className="flex items-center gap-1">
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            onClick={() => {
                              void deleteTask(task.id).then(() => {
                                actionPopup.deleted('Tugas Berhasil Dihapus', {
                                  description: task.title,
                                  action: {
                                    label: 'Urungkan',
                                    onClick: async () => {
                                      await createTask({
                                        title: task.title,
                                        description: task.description,
                                        priority: task.priority,
                                        status: task.status,
                                        dueDate: task.dueDate,
                                        dueTime: task.dueTime,
                                        tags: task.tags,
                                      })
                                      toast.success('Tugas dipulihkan', {
                                        description: task.title,
                                      })
                                    },
                                  },
                                })
                              })
                              setConfirmDeleteId(null)
                            }}
                            className="h-7 px-2 text-[11px]"
                          >
                            Hapus
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setConfirmDeleteId(null)}
                            className="h-7 px-1.5 text-[11px]"
                          >
                            Batal
                          </Button>
                        </div>
                      ) : (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => setConfirmDeleteId(task.id)}
                          aria-label="Hapus tugas"
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
          <div className="border-t border-border bg-muted/20 px-5 py-2.5 text-xs text-muted-foreground">
            Menampilkan {filteredTasks.length} dari {tasks.length} tugas.
          </div>
        </Card>
      )}

      <TaskFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editingTask={editingTask}
      />
    </div>
  )
}
