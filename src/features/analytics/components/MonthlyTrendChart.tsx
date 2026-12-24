import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useMoneyFormat } from '@/hooks/useMoneyFormat'
import type { MonthlyTrendPoint } from '@/services/analytics.service'

interface MonthlyTrendChartProps {
  data: MonthlyTrendPoint[]
}

interface TrendTooltipProps {
  active?: boolean
  label?: string
  payload?: { payload?: MonthlyTrendPoint }[]
}

function TrendTooltip({ active, label, payload }: TrendTooltipProps) {
  const { formatMoney } = useMoneyFormat()
  const point = payload?.[0]?.payload
  if (!active || !point) return null

  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2.5 shadow-lg space-y-1">
      <p className="text-[11px] font-medium text-muted-foreground">
        {label} {point.month.slice(0, 4)}
      </p>
      <div className="flex items-center justify-between gap-4 text-xs">
        <span className="text-muted-foreground">Surplus Tabungan</span>
        <span
          className={`font-semibold num-tabular ${
            point.savings >= 0 ? 'text-foreground' : 'text-negative'
          }`}
        >
          {formatMoney(point.savings, { showSign: point.savings > 0 })}
        </span>
      </div>
      <div className="flex items-center justify-between gap-4 text-xs">
        <span className="text-muted-foreground">Rasio Tabungan</span>
        <span className="font-medium text-positive num-tabular">
          {point.savingsRate}%
        </span>
      </div>
    </div>
  )
}

export function MonthlyTrendChart({ data }: MonthlyTrendChartProps) {
  const { formatCompactMoney, formatMoney } = useMoneyFormat()
  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle>Tren Tabungan &amp; Rasio Surplus</CardTitle>
        <CardDescription>
          Perkembangan surplus bulanan (IDR) dan persentase tabungan terhadap pemasukan
        </CardDescription>
      </CardHeader>

      <CardContent className="flex-1 pt-2">
        <div
          role="img"
          aria-label={`Grafik tren tabungan dan rasio surplus untuk ${data.length} bulan terakhir`}
          className="h-[240px] w-full"
        >
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={data}
              margin={{ top: 8, right: 4, left: -12, bottom: 0 }}
            >
              <defs>
                <linearGradient id="savingsTrendFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" stopOpacity={0.22} />
                  <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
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
                yAxisId="left"
                axisLine={false}
                tickLine={false}
                tickFormatter={(val: number) => formatCompactMoney(val)}
                tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
                width={68}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                axisLine={false}
                tickLine={false}
                tickFormatter={(val: number) => `${val}%`}
                tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
                width={42}
              />
              <Tooltip content={<TrendTooltip />} />
              <Area
                yAxisId="left"
                type="monotone"
                dataKey="savings"
                name="Surplus Tabungan"
                stroke="#6366f1"
                strokeWidth={2.25}
                fill="url(#savingsTrendFill)"
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="savingsRate"
                name="Rasio Tabungan (%)"
                stroke="#10b981"
                strokeWidth={2.25}
                dot={{ r: 3.5, fill: '#10b981', strokeWidth: 0 }}
                activeDot={{ r: 4.5 }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        <table className="sr-only">
          <caption>Tabel tren surplus tabungan dan rasio tabungan</caption>
          <thead>
            <tr>
              <th>Bulan</th>
              <th>Surplus</th>
              <th>Rasio Tabungan</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row) => (
              <tr key={row.month}>
                <td>{row.label}</td>
                <td>{formatMoney(row.savings)}</td>
                <td>{row.savingsRate}%</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-3 flex items-center justify-end gap-4 text-[11px] font-medium text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-indigo-500" />
            Surplus (IDR)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-emerald-500" />
            Rasio Tabungan (%)
          </span>
        </div>
      </CardContent>
    </Card>
  )
}
