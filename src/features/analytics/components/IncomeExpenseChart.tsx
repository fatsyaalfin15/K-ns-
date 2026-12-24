import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useMoneyFormat } from '@/hooks/useMoneyFormat'
import type { MonthlyTrendPoint } from '@/services/analytics.service'

interface IncomeExpenseChartProps {
  data: MonthlyTrendPoint[]
}

interface TooltipPayloadEntry {
  name: string
  value: number
  color: string
  payload?: MonthlyTrendPoint
}

interface CustomTooltipProps {
  active?: boolean
  label?: string
  payload?: TooltipPayloadEntry[]
}

function ComparisonTooltip({ active, label, payload }: CustomTooltipProps) {
  const { formatMoney } = useMoneyFormat()
  if (!active || !payload || payload.length === 0) return null
  const point = payload[0]?.payload
  const year = point?.month?.slice(0, 4) ?? ''
  const net = point ? point.income - point.expense : 0

  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2.5 shadow-lg">
      <p className="mb-1.5 text-[11px] font-medium text-muted-foreground">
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
            <span className="font-medium text-foreground num-tabular">
              {formatMoney(entry.value)}
            </span>
          </div>
        ))}
        <div className="mt-1.5 flex items-center justify-between gap-4 border-t border-border pt-1.5 text-xs">
          <span className="text-muted-foreground">Selisih Bersih</span>
          <span
            className={`font-semibold num-tabular ${
              net >= 0 ? 'text-positive' : 'text-negative'
            }`}
          >
            {formatMoney(net, { showSign: net > 0 })}
          </span>
        </div>
      </div>
    </div>
  )
}

export function IncomeExpenseChart({ data }: IncomeExpenseChartProps) {
  const { formatCompactMoney, formatMoney } = useMoneyFormat()
  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle>Perbandingan Pemasukan vs Pengeluaran</CardTitle>
        <CardDescription>
          Komparasi bulanan arus kas masuk dan keluar selama {data.length} bulan terakhir
        </CardDescription>
      </CardHeader>

      <CardContent className="flex-1 pt-2">
        <div
          role="img"
          aria-label={`Grafik perbandingan pemasukan dan pengeluaran selama ${data.length} bulan terakhir`}
          className="h-[260px] w-full"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
              barGap={4}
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
                content={<ComparisonTooltip />}
                cursor={{ fill: 'var(--muted)', opacity: 0.45 }}
              />
              <Bar
                dataKey="income"
                name="Pemasukan"
                fill="#10b981"
                radius={[5, 5, 0, 0]}
                maxBarSize={22}
              />
              <Bar
                dataKey="expense"
                name="Pengeluaran"
                fill="#f43f5e"
                radius={[5, 5, 0, 0]}
                maxBarSize={22}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <table className="sr-only">
          <caption>Tabel perbandingan pemasukan vs pengeluaran bulanan</caption>
          <thead>
            <tr>
              <th>Bulan</th>
              <th>Pemasukan</th>
              <th>Pengeluaran</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row) => (
              <tr key={row.month}>
                <td>{row.label}</td>
                <td>{formatMoney(row.income)}</td>
                <td>{formatMoney(row.expense)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-3 flex items-center justify-end gap-4 text-[11px] font-medium text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-emerald-500" />
            Pemasukan
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-rose-500" />
            Pengeluaran
          </span>
        </div>
      </CardContent>
    </Card>
  )
}
