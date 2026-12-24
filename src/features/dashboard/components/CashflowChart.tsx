import { useState } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { CashflowPoint } from '@/domain/models'
import { useMoneyFormat } from '@/hooks/useMoneyFormat'
import type { CashflowRange } from '@/store/dashboard.store'

interface CashflowChartProps {
  data: CashflowPoint[]
  range: CashflowRange
  onRangeChange: (range: CashflowRange) => void
}

type ChartView = 'cashflow' | 'savings'

interface TooltipPayloadEntry {
  name: string
  value: number
  color: string
  payload?: CashflowPoint
}

interface CustomTooltipProps {
  active?: boolean
  label?: string
  payload?: TooltipPayloadEntry[]
}

function ChartTooltip({ active, label, payload }: CustomTooltipProps) {
  const { formatMoney } = useMoneyFormat()
  if (!active || !payload || payload.length === 0) return null
  const year = payload[0]?.payload?.month?.slice(0, 4) ?? ''

  return (
    <div className="rounded-xl border border-border bg-popover px-3.5 py-2.5 shadow-lg">
      <p className="mb-1.5 text-[11px] font-semibold text-muted-foreground">
        {label} {year}
      </p>
      <div className="space-y-1">
        {payload.map((entry) => (
          <div
            key={entry.name}
            className="flex items-center justify-between gap-4 text-xs"
          >
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <span
                className="size-2 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              {entry.name}
            </span>
            <span className="font-semibold text-foreground num-tabular">
              {formatMoney(entry.value)}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function CashflowChart({ data, range, onRangeChange }: CashflowChartProps) {
  const [view, setView] = useState<ChartView>('cashflow')
  const { formatCompactMoney, formatMoney } = useMoneyFormat()

  return (
    <Card className="flex flex-col">
      <CardHeader className="flex-row flex-wrap items-start justify-between gap-3 space-y-0">
        <div>
          <CardTitle>Arus Kas Bulanan</CardTitle>
          <CardDescription>
            Perbandingan pemasukan, pengeluaran, dan surplus tabungan
          </CardDescription>
        </div>

        <div className="flex items-center gap-2">
          <Tabs value={view} onValueChange={(v) => setView(v as ChartView)}>
            <TabsList>
              <TabsTrigger value="cashflow">Arus Kas</TabsTrigger>
              <TabsTrigger value="savings">Tabungan</TabsTrigger>
            </TabsList>
          </Tabs>

          <Tabs
            value={String(range)}
            onValueChange={(v) => onRangeChange(Number(v) as CashflowRange)}
          >
            <TabsList>
              <TabsTrigger value="3">3B</TabsTrigger>
              <TabsTrigger value="6">6B</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </CardHeader>

      <CardContent className="flex-1 pt-2">
        <div
          role="img"
          aria-label={`Grafik ${view === 'cashflow' ? 'Arus Kas Bulanan' : 'Surplus Tabungan Bulanan'} untuk ${data.length} bulan terakhir`}
          className="h-[260px] w-full"
        >
          <ResponsiveContainer width="100%" height="100%">
            {view === 'cashflow' ? (
              <AreaChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity={0.22} />
                    <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="expenseFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f43f5e" stopOpacity={0.18} />
                    <stop offset="100%" stopColor="#f43f5e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="var(--border)"
                />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
                  dy={8}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(val: number) => formatCompactMoney(val)}
                  tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
                  width={68}
                />
                <Tooltip content={<ChartTooltip />} />
                <Area
                  type="monotone"
                  dataKey="income"
                  name="Pemasukan"
                  stroke="#10b981"
                  strokeWidth={2.25}
                  fill="url(#incomeFill)"
                  activeDot={{ r: 4.5, strokeWidth: 0, fill: '#10b981' }}
                />
                <Area
                  type="monotone"
                  dataKey="expense"
                  name="Pengeluaran"
                  stroke="#f43f5e"
                  strokeWidth={2}
                  fill="url(#expenseFill)"
                  activeDot={{ r: 4.5, strokeWidth: 0, fill: '#f43f5e' }}
                />
              </AreaChart>
            ) : (
              <BarChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="var(--border)"
                />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
                  dy={8}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(val: number) => formatCompactMoney(val)}
                  tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
                  width={68}
                />
                <Tooltip
                  content={<ChartTooltip />}
                  cursor={{ fill: 'var(--muted)', opacity: 0.45 }}
                />
                <Bar
                  dataKey="savings"
                  name="Tabungan Bersih"
                  fill="var(--primary)"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={38}
                />
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>

        {/* Screen-reader accessible tabular fallback */}
        <table className="sr-only">
          <caption>Ringkasan arus kas bulanan ({range} bulan terakhir)</caption>
          <thead>
            <tr>
              <th>Bulan</th>
              <th>Pemasukan</th>
              <th>Pengeluaran</th>
              <th>Tabungan Bersih</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row) => (
              <tr key={row.month}>
                <td>{row.label}</td>
                <td>{formatMoney(row.income)}</td>
                <td>{formatMoney(row.expense)}</td>
                <td>{formatMoney(row.savings)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Clean Color Legend */}
        <div className="mt-3 flex items-center justify-end gap-4 text-[11px] font-medium text-muted-foreground">
          {view === 'cashflow' ? (
            <>
              <span className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-full bg-emerald-500" />
                Pemasukan
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-full bg-rose-500" />
                Pengeluaran
              </span>
            </>
          ) : (
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-primary" />
              Surplus Tabungan Bulanan
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
