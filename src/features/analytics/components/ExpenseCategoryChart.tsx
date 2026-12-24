import { PieChart as PieIcon } from 'lucide-react'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { EmptyState } from '@/components/shared/EmptyState'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useMoneyFormat } from '@/hooks/useMoneyFormat'
import type { CategoryExpenseItem } from '@/services/analytics.service'

interface ExpenseCategoryChartProps {
  items: CategoryExpenseItem[]
  rangeMonths: number
}

// Cohesive, vibrant modern SaaS palette
const CATEGORY_COLORS = [
  '#4f46e5', // indigo-600
  '#10b981', // emerald-500
  '#f59e0b', // amber-500
  '#f43f5e', // rose-500
  '#0ea5e9', // sky-500
  '#8b5cf6', // violet-500
  '#14b8a6', // teal-500
]

interface PieTooltipProps {
  active?: boolean
  payload?: { payload?: CategoryExpenseItem }[]
}

function CategoryTooltip({ active, payload }: PieTooltipProps) {
  const { formatMoney } = useMoneyFormat()
  const item = payload?.[0]?.payload
  if (!active || !item) return null

  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 shadow-lg">
      <p className="text-xs font-medium text-foreground">{item.categoryName}</p>
      <p className="mt-1 text-xs font-semibold text-foreground num-tabular">
        {formatMoney(item.amount)}
      </p>
      <p className="text-[11px] text-muted-foreground num-tabular">
        {item.percentage}% · {item.count} transaksi
      </p>
    </div>
  )
}

export function ExpenseCategoryChart({
  items,
  rangeMonths,
}: ExpenseCategoryChartProps) {
  const { formatMoney } = useMoneyFormat()
  const totalAmount = items.reduce((sum, i) => sum + i.amount, 0)

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle>Distribusi Pengeluaran Kategori</CardTitle>
        <CardDescription>
          Proporsi pengeluaran berdasarkan kategori ({rangeMonths} bulan terakhir)
        </CardDescription>
      </CardHeader>

      <CardContent className="flex-1">
        {items.length === 0 ? (
          <EmptyState
            icon={PieIcon}
            title="Belum ada data pengeluaran"
            description="Catat transaksi pengeluaran untuk melihat distribusi berdasarkan kategori."
            className="py-8"
          />
        ) : (
          <div className="grid grid-cols-1 items-center gap-5 sm:grid-cols-12">
            {/* Donut Chart */}
            <div
              role="img"
              aria-label={`Diagram distribusi pengeluaran untuk ${items.length} kategori dengan total ${formatMoney(totalAmount)}`}
              className="relative h-[200px] sm:col-span-5"
            >
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={items}
                    dataKey="amount"
                    nameKey="categoryName"
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={82}
                    paddingAngle={2}
                    strokeWidth={0}
                  >
                    {items.map((item, idx) => (
                      <Cell
                        key={item.categoryId}
                        fill={CATEGORY_COLORS[idx % CATEGORY_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<CategoryTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-[10px] font-medium text-muted-foreground">
                  Total
                </span>
                <span className="mt-0.5 text-xs font-semibold text-foreground num-tabular">
                  {items.length} kategori
                </span>
              </div>
            </div>

            {/* Ranked List */}
            <div className="space-y-2.5 sm:col-span-7">
              {items.slice(0, 6).map((item, idx) => {
                const color = CATEGORY_COLORS[idx % CATEGORY_COLORS.length]
                return (
                  <div key={item.categoryId} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="flex items-center gap-2 min-w-0">
                        <span
                          className="size-2 shrink-0 rounded-full"
                          style={{ backgroundColor: color }}
                        />
                        <span className="truncate font-medium text-foreground">
                          {item.categoryName}
                        </span>
                      </span>
                      <span className="shrink-0 text-muted-foreground num-tabular">
                        <strong className="font-medium text-foreground">
                          {formatMoney(item.amount)}
                        </strong>{' '}
                        · {item.percentage}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${Math.min(100, item.percentage)}%`,
                          backgroundColor: color,
                        }}
                      />
                    </div>
                  </div>
                )
              })}

              <div className="border-t border-border pt-2 flex items-center justify-between text-xs text-muted-foreground">
                <span>Total Pengeluaran</span>
                <span className="font-semibold text-foreground num-tabular">
                  {formatMoney(totalAmount)}
                </span>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
