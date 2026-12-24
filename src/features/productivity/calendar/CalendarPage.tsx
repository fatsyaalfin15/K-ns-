import {
  ArrowDownLeft,
  ArrowUpRight,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Plus,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import type { Task, Transaction } from '@/domain/models'
import { toLocalDateKey } from '@/domain/utils/streak'
import { useMoneyFormat } from '@/hooks/useMoneyFormat'
import { formatDateLong, formatMonthYear } from '@/lib/formatters'
import { cn } from '@/lib/utils'
import { useFinanceStore } from '@/store/finance.store'
import { useProductivityStore } from '@/store/productivity.store'
import { buildMonthCalendarGrid, TASK_PRIORITY_META } from '../productivity-meta'
import { TaskFormDialog } from '../tasks/TaskFormDialog'

const WEEKDAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']

export function CalendarPage() {
  const tasks = useProductivityStore((s) => s.tasks)
  const loadProductivity = useProductivityStore((s) => s.loadProductivity)
  const toggleTask = useProductivityStore((s) => s.toggleTask)

  const transactions = useFinanceStore((s) => s.transactions)
  const loadFinance = useFinanceStore((s) => s.loadFinance)
  const { formatMoney } = useMoneyFormat()

  const [todayKey] = useState(() => toLocalDateKey())
  const [viewCursor, setViewCursor] = useState(() => {
    const now = new Date()
    return { year: now.getFullYear(), monthIndex: now.getMonth() }
  })
  const [selectedDate, setSelectedDate] = useState(() => toLocalDateKey())

  const [taskDialogOpen, setTaskDialogOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)

  useEffect(() => {
    void loadProductivity()
    void loadFinance()
  }, [loadProductivity, loadFinance])

  const cells = useMemo(
    () => buildMonthCalendarGrid(viewCursor.year, viewCursor.monthIndex, todayKey),
    [viewCursor.year, viewCursor.monthIndex, todayKey],
  )

  const monthKey = `${viewCursor.year}-${String(viewCursor.monthIndex + 1).padStart(2, '0')}`

  const tasksByDate = useMemo(() => {
    const map = new Map<string, Task[]>()
    for (const task of tasks) {
      if (!task.dueDate) continue
      const existing = map.get(task.dueDate) ?? []
      existing.push(task)
      map.set(task.dueDate, existing)
    }
    return map
  }, [tasks])

  const txByDate = useMemo(() => {
    const map = new Map<string, Transaction[]>()
    for (const tx of transactions) {
      const key = toLocalDateKey(new Date(tx.date))
      const existing = map.get(key) ?? []
      existing.push(tx)
      map.set(key, existing)
    }
    return map
  }, [transactions])

  const selectedTasks = tasksByDate.get(selectedDate) ?? []
  const selectedTransactions = txByDate.get(selectedDate) ?? []

  const shiftMonth = (delta: number) => {
    setViewCursor((prev) => {
      const next = new Date(prev.year, prev.monthIndex + delta, 1)
      return { year: next.getFullYear(), monthIndex: next.getMonth() }
    })
  }

  const jumpToToday = () => {
    const [y, m] = todayKey.split('-').map(Number)
    setViewCursor({ year: y, monthIndex: m - 1 })
    setSelectedDate(todayKey)
  }

  const openNewTaskForSelected = () => {
    setEditingTask(null)
    setTaskDialogOpen(true)
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-foreground sm:text-xl">
            Kalender Aktivitas
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground sm:text-[13px]">
            Tinjau jadwal tugas dan aktivitas keuangan dalam tampilan kalender bulanan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" size="sm" onClick={jumpToToday}>
            Hari Ini
          </Button>

          <div className="inline-flex items-center rounded-md border border-border bg-card p-0.5">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-7"
              onClick={() => shiftMonth(-1)}
              aria-label="Bulan sebelumnya"
            >
              <ChevronLeft className="size-3.5" />
            </Button>
            <span className="min-w-[126px] px-2 text-center text-xs font-medium text-foreground">
              {formatMonthYear(monthKey)}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-7"
              onClick={() => shiftMonth(1)}
              aria-label="Bulan berikutnya"
            >
              <ChevronRight className="size-3.5" />
            </Button>
          </div>

          <Button type="button" size="sm" onClick={openNewTaskForSelected}>
            <Plus className="size-3.5" />
            <span>Tambah Tugas</span>
          </Button>
        </div>
      </div>

      {/* Calendar + Agenda Split */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Monthly Grid */}
        <Card className="overflow-hidden lg:col-span-8">
          <div className="grid grid-cols-7 border-b border-border bg-muted/40">
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="py-2.5 text-center text-[11px] font-medium text-muted-foreground"
              >
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 divide-x divide-y divide-border">
            {cells.map((cell) => {
              const dayTasks = tasksByDate.get(cell.dateKey) ?? []
              const dayTx = txByDate.get(cell.dateKey) ?? []
              const isSelected = cell.dateKey === selectedDate
              const pendingTasks = dayTasks.filter((t) => t.status !== 'done').length

              return (
                <button
                  key={cell.dateKey}
                  type="button"
                  onClick={() => setSelectedDate(cell.dateKey)}
                  className={cn(
                    'flex min-h-[76px] sm:min-h-[96px] flex-col items-stretch p-1.5 sm:p-2 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/50',
                    !cell.inCurrentMonth && 'bg-muted/20 text-muted-foreground/50',
                    cell.inCurrentMonth && 'bg-card hover:bg-muted/30',
                    isSelected && 'bg-accent/70 ring-1 ring-inset ring-foreground/40',
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={cn(
                        'inline-flex size-6 items-center justify-center rounded-full text-xs font-medium num-tabular',
                        cell.isToday && 'bg-primary text-primary-foreground font-semibold',
                        !cell.isToday && cell.inCurrentMonth && 'text-foreground',
                      )}
                    >
                      {cell.dayNumber}
                    </span>

                    {dayTx.length > 0 && (
                      <span
                        className="size-1.5 rounded-full bg-positive"
                        title={`${dayTx.length} transaksi`}
                      />
                    )}
                  </div>

                  {/* Desktop compact previews */}
                  <div className="mt-1 hidden space-y-1 sm:block">
                    {dayTasks.slice(0, 2).map((t) => (
                      <div
                        key={t.id}
                        className={cn(
                          'truncate rounded px-1.5 py-0.5 text-[10px] font-medium',
                          t.status === 'done'
                            ? 'bg-muted text-muted-foreground line-through'
                            : 'bg-secondary text-secondary-foreground',
                        )}
                      >
                        {t.title}
                      </div>
                    ))}
                    {dayTasks.length > 2 && (
                      <div className="px-1 text-[10px] text-muted-foreground num-tabular">
                        +{dayTasks.length - 2} lainnya
                      </div>
                    )}
                  </div>

                  {/* Mobile dot indicators */}
                  {(pendingTasks > 0 || dayTasks.length > 0) && (
                    <div className="mt-auto flex items-center gap-1 pt-1 sm:hidden">
                      <span className="size-1.5 rounded-full bg-foreground" />
                      <span className="text-[10px] text-muted-foreground num-tabular">
                        {dayTasks.length}
                      </span>
                    </div>
                  )}
                </button>
              )
            })}
          </div>
        </Card>

        {/* Selected Date Agenda Panel */}
        <Card className="flex flex-col lg:col-span-4">
          <CardHeader className="border-b border-border pb-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <CardTitle className="flex items-center gap-1.5">
                  <CalendarIcon className="size-3.5 text-muted-foreground" />
                  <span>Agenda Harian</span>
                </CardTitle>
                <CardDescription className="mt-1">
                  {formatDateLong(`${selectedDate}T12:00:00`)}
                </CardDescription>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={openNewTaskForSelected}
                className="h-7 text-xs"
              >
                <Plus className="size-3" />
                <span>Tugas</span>
              </Button>
            </div>
          </CardHeader>

          <CardContent className="flex-1 space-y-5 pt-4">
            {/* Tasks on Selected Date */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <h4 className="text-xs font-semibold text-foreground">
                  Tugas ({selectedTasks.length})
                </h4>
              </div>

              {selectedTasks.length === 0 ? (
                <p className="rounded-lg border border-dashed border-border px-3 py-5 text-center text-xs text-muted-foreground">
                  Tidak ada tugas pada tanggal ini.
                </p>
              ) : (
                <ul className="space-y-1.5">
                  {selectedTasks.map((task) => {
                    const isDone = task.status === 'done'
                    const pMeta = TASK_PRIORITY_META[task.priority]
                    return (
                      <li
                        key={task.id}
                        className="flex items-start gap-2.5 rounded-lg border border-border bg-muted/20 px-3 py-2.5"
                      >
                        <Checkbox
                          checked={isDone}
                          onCheckedChange={() => void toggleTask(task.id)}
                          className="mt-0.5"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setEditingTask(task)
                            setTaskDialogOpen(true)
                          }}
                          className="min-w-0 flex-1 text-left cursor-pointer"
                        >
                          <p
                            className={cn(
                              'text-xs font-medium text-foreground',
                              isDone && 'line-through text-muted-foreground',
                            )}
                          >
                            {task.title}
                          </p>
                          <div className="mt-1 flex items-center gap-2 text-[11px] text-muted-foreground">
                            <span className="inline-flex items-center gap-1">
                              <span
                                className={cn('size-1.5 rounded-full', pMeta.dotClass)}
                              />
                              {pMeta.label}
                            </span>
                            {task.dueTime && (
                              <span className="inline-flex items-center gap-1 num-tabular">
                                <Clock className="size-3" />
                                {task.dueTime}
                              </span>
                            )}
                          </div>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>

            {/* Financial Activity on Selected Date */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <h4 className="text-xs font-semibold text-foreground">
                  Transaksi Keuangan ({selectedTransactions.length})
                </h4>
              </div>

              {selectedTransactions.length === 0 ? (
                <p className="rounded-lg border border-dashed border-border px-3 py-4 text-center text-xs text-muted-foreground">
                  Tidak ada catatan transaksi pada tanggal ini.
                </p>
              ) : (
                <ul className="space-y-1.5">
                  {selectedTransactions.map((tx) => {
                    const isIncome = tx.type === 'income'
                    return (
                      <li
                        key={tx.id}
                        className="flex items-center justify-between gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-medium text-foreground">
                            {tx.title}
                          </p>
                          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                            <span>{tx.accountName}</span>
                            {tx.isRecurring && (
                              <Badge variant="outline" className="text-[9px] px-1">
                                Berulang
                              </Badge>
                            )}
                          </div>
                        </div>

                        <span
                          className={cn(
                            'inline-flex items-center gap-0.5 font-medium num-tabular shrink-0',
                            isIncome ? 'text-positive' : 'text-foreground',
                          )}
                        >
                          {isIncome ? (
                            <ArrowDownLeft className="size-3" />
                          ) : (
                            <ArrowUpRight className="size-3 text-muted-foreground" />
                          )}
                          {formatMoney(tx.amount)}
                        </span>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <TaskFormDialog
        open={taskDialogOpen}
        onOpenChange={setTaskDialogOpen}
        editingTask={editingTask}
        defaultDueDate={selectedDate}
      />
    </div>
  )
}
