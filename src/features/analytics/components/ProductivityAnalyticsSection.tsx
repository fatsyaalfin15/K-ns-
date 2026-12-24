import { CheckSquare, Flame, Target, Trophy } from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { EmptyState } from '@/components/shared/EmptyState'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'
import type {
  DailyHabitTrendPoint,
  ProductivityAnalyticsReport,
} from '@/services/analytics.service'

interface ProductivityAnalyticsSectionProps {
  report: ProductivityAnalyticsReport
}

interface HabitTrendTooltipProps {
  active?: boolean
  payload?: { payload?: DailyHabitTrendPoint }[]
}

function HabitTrendTooltip({ active, payload }: HabitTrendTooltipProps) {
  const point = payload?.[0]?.payload
  if (!active || !point) return null

  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 shadow-lg">
      <p className="text-[11px] font-medium text-muted-foreground">{point.label}</p>
      <p className="mt-1 text-xs font-semibold text-foreground num-tabular">
        {point.rate}% selesai
      </p>
      <p className="text-[11px] text-muted-foreground num-tabular">
        {point.completed} dari {point.total} kebiasaan
      </p>
    </div>
  )
}

const PRIORITY_DOTS: Record<string, string> = {
  urgent: 'bg-negative',
  high: 'bg-warning',
  medium: 'bg-foreground/55',
  low: 'bg-muted-foreground/40',
}

export function ProductivityAnalyticsSection({
  report,
}: ProductivityAnalyticsSectionProps) {
  return (
    <div className="space-y-5">
      {/* 4 Productivity KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">
              Penyelesaian Tugas
            </span>
            <span className="flex size-8 items-center justify-center rounded-xl bg-sky-500/12 text-sky-600 dark:bg-sky-400/15 dark:text-sky-400">
              <CheckSquare className="size-4" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-bold tracking-tight text-foreground num-tabular">
            {report.taskCompletionRate}%
          </p>
          <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground num-tabular">
            <span>
              {report.completedTasks}/{report.totalTasks} tugas
            </span>
            {report.overdueTasks > 0 && (
              <Badge variant="negative">{report.overdueTasks} terlambat</Badge>
            )}
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">
              Konsistensi 14 Hari
            </span>
            <span className="flex size-8 items-center justify-center rounded-xl bg-orange-500/12 text-orange-600 dark:bg-orange-400/15 dark:text-orange-400">
              <Flame className="size-4" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-bold tracking-tight text-foreground num-tabular">
            {report.habitConsistency14d}%
          </p>
          <p className="mt-2 text-xs text-muted-foreground num-tabular">
            Rata-rata dari {report.totalHabits} kebiasaan aktif
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">
              Streak Tertinggi
            </span>
            <span className="flex size-8 items-center justify-center rounded-xl bg-amber-500/12 text-amber-600 dark:bg-amber-400/15 dark:text-amber-400">
              <Trophy className="size-4" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-bold tracking-tight text-foreground num-tabular">
            {report.topCurrentStreak} hari
          </p>
          <p className="mt-2 text-xs text-muted-foreground num-tabular">
            Rekor terbaik sepanjang waktu: {report.bestHistoricalStreak}h
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">
              Target Pribadi
            </span>
            <span className="flex size-8 items-center justify-center rounded-xl bg-violet-500/12 text-violet-600 dark:bg-violet-400/15 dark:text-violet-400">
              <Target className="size-4" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-bold tracking-tight text-foreground num-tabular">
            {report.personalGoalsSummary.avgProgress}%
          </p>
          <p className="mt-2 text-xs text-muted-foreground num-tabular">
            {report.personalGoalsSummary.completedMilestones}/
            {report.personalGoalsSummary.totalMilestones} milestone selesai
          </p>
        </Card>
      </div>

      {/* 14-Day Habit Trend + Task Distribution */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card className="flex flex-col lg:col-span-7">
          <CardHeader>
            <CardTitle>Tren Konsistensi Kebiasaan (14 Hari)</CardTitle>
            <CardDescription>
              Persentase kebiasaan harian yang diselesaikan setiap hari
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1 pt-2">
            {report.totalHabits === 0 ? (
              <EmptyState
                icon={Flame}
                title="Belum ada kebiasaan tercatat"
                description="Tambahkan kebiasaan di modul Kebiasaan untuk melihat tren konsistensi 14 hari."
                className="py-8"
              />
            ) : (
              <div className="h-[240px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={report.dailyHabitTrend}
                    margin={{ top: 8, right: 6, left: -18, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="var(--border)"
                    />
                    <XAxis
                      dataKey="label"
                      axisLine={false}
                      tickLine={false}
                      interval={1}
                      tick={{ fill: 'var(--muted-foreground)', fontSize: 10 }}
                      dy={6}
                    />
                    <YAxis
                      domain={[0, 100]}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v: number) => `${v}%`}
                      tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
                      width={46}
                    />
                    <Tooltip
                      content={<HabitTrendTooltip />}
                      cursor={{ fill: 'var(--muted)', opacity: 0.45 }}
                    />
                    <Bar
                      dataKey="rate"
                      name="Konsistensi"
                      fill="var(--positive)"
                      radius={[4, 4, 0, 0]}
                      maxBarSize={24}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="flex flex-col lg:col-span-5">
          <CardHeader>
            <CardTitle>Distribusi Tugas</CardTitle>
            <CardDescription>Komposisi berdasarkan status &amp; tingkat prioritas</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 space-y-5">
            {report.totalTasks === 0 ? (
              <EmptyState
                icon={CheckSquare}
                title="Belum ada tugas"
                description="Buat tugas harian untuk mulai memantau distribusi produktivitas."
                className="py-8"
              />
            ) : (
              <>
                <div className="space-y-3">
                  {report.tasksByStatus.map((row) => (
                    <div key={row.status} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-foreground">{row.label}</span>
                        <span className="text-muted-foreground num-tabular">
                          {row.count} ({row.pct}%)
                        </span>
                      </div>
                      <Progress
                        value={row.pct}
                        indicatorClassName={
                          row.status === 'done' ? 'bg-positive' : 'bg-foreground'
                        }
                      />
                    </div>
                  ))}
                </div>

                <div className="border-t border-border pt-4">
                  <p className="mb-2.5 text-[11px] font-medium text-muted-foreground">
                    Berdasarkan Prioritas
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {report.tasksByPriority.map((item) => (
                      <div
                        key={item.priority}
                        className="flex items-center justify-between rounded-lg border border-border bg-muted/25 px-3 py-2 text-xs"
                      >
                        <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                          <span
                            className={cn(
                              'size-1.5 rounded-full',
                              PRIORITY_DOTS[item.priority],
                            )}
                          />
                          {item.label}
                        </span>
                        <span className="font-semibold text-foreground num-tabular">
                          {item.count}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Habit Consistency Ranking */}
      <Card>
        <CardHeader>
          <CardTitle>Performa Per Kebiasaan (14 Hari Terakhir)</CardTitle>
          <CardDescription>
            Urutan konsistensi dan streak aktif untuk mengevaluasi rutinitas harian
          </CardDescription>
        </CardHeader>
        <CardContent>
          {report.habitRanking.length === 0 ? (
            <p className="py-6 text-center text-xs text-muted-foreground">
              Belum ada kebiasaan untuk dianalisis.
            </p>
          ) : (
            <div className="divide-y divide-border">
              {report.habitRanking.map((habit) => (
                <div
                  key={habit.id}
                  className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-[13px] font-medium text-foreground">
                        {habit.title}
                      </p>
                      <Badge variant="secondary">{habit.category}</Badge>
                    </div>
                    <p className="mt-0.5 text-[11px] text-muted-foreground num-tabular">
                      Selesai {habit.completed14d}/14 hari · Rekor terbaik {habit.bestStreak}h
                    </p>
                  </div>

                  <div className="flex items-center gap-4 sm:w-64 shrink-0">
                    <div className="flex-1 space-y-1">
                      <div className="flex justify-between text-[11px] num-tabular">
                        <span className="text-muted-foreground">Konsistensi</span>
                        <span className="font-medium text-foreground">
                          {habit.consistency14d}%
                        </span>
                      </div>
                      <Progress
                        value={habit.consistency14d}
                        indicatorClassName="bg-positive"
                      />
                    </div>

                    <Badge variant="outline" className="gap-1 num-tabular shrink-0">
                      <Flame className="size-3 text-warning" />
                      {habit.currentStreak}h
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
