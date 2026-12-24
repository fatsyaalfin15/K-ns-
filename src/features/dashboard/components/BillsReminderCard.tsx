import { BellRing, Check } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import type { BillSubscription } from '@/domain/models'
import { PAYMENT_METHOD_LABELS } from '@/features/finance/finance-meta'
import { useMoneyFormat } from '@/hooks/useMoneyFormat'
import { getCurrentMonthKey } from '@/lib/formatters'
import { actionPopup } from '@/store/action-popup.store'
import { useFinanceStore } from '@/store/finance.store'

export function BillsReminderCard() {
  const bills = useFinanceStore((s) => s.bills)
  const payBillForMonth = useFinanceStore((s) => s.payBillForMonth)
  const { formatMoney } = useMoneyFormat()
  const [payingId, setPayingId] = useState<string | null>(null)
  const [currentMonth] = useState(() => getCurrentMonthKey())
  const [todayDay] = useState(() => new Date().getDate())

  const unpaidBills = useMemo(() => {
    return bills
      .filter((b) => b.lastPaidMonth !== currentMonth)
      .map((bill) => ({
        bill,
        daysUntil: bill.dueDay - todayDay,
      }))
      .sort((a, b) => a.daysUntil - b.daysUntil)
      .slice(0, 4)
  }, [bills, currentMonth, todayDay])

  if (unpaidBills.length === 0) return null

  const handlePayNow = async (bill: BillSubscription) => {
    setPayingId(bill.id)
    try {
      await payBillForMonth(bill.id, currentMonth)
      actionPopup.added(
        'Tagihan Berhasil Dibayar',
        `${bill.title} · Otomatis tercatat di Transaksi`,
      )
    } finally {
      setPayingId(null)
    }
  }

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
        <div className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-xl bg-amber-500/12 text-amber-600 dark:bg-amber-400/15 dark:text-amber-400">
            <BellRing className="size-4" />
          </span>
          <div>
            <CardTitle>Tagihan Belum Dibayar Bulan Ini</CardTitle>
            <CardDescription>
              Pengingat otomatis dari daftar Tagihan &amp; Langganan Rutin Anda
            </CardDescription>
          </div>
        </div>
        <Link
          to="/finance/bills"
          className="text-xs font-semibold text-primary hover:underline"
        >
          Kelola →
        </Link>
      </CardHeader>

      <CardContent>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
          {unpaidBills.map(({ bill, daysUntil }) => {
            const isOverdue = daysUntil < 0
            const isSoon = daysUntil >= 0 && daysUntil <= 5
            const dueText =
              daysUntil < 0
                ? `Lewat ${Math.abs(daysUntil)}h`
                : daysUntil === 0
                  ? 'Hari ini'
                  : `Tgl ${bill.dueDay}`

            return (
              <div
                key={bill.id}
                className="flex flex-col justify-between gap-2.5 rounded-xl border border-border bg-muted/25 p-3.5"
              >
                <div className="space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="truncate text-xs font-semibold text-foreground">
                      {bill.title}
                    </p>
                    <Badge
                      variant={
                        isOverdue ? 'negative' : isSoon ? 'warning' : 'outline'
                      }
                      className="text-[10px] shrink-0"
                    >
                      {dueText}
                    </Badge>
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    {bill.categoryName} · {PAYMENT_METHOD_LABELS[bill.paymentMethod]}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="text-xs font-bold text-foreground num-tabular">
                    {formatMoney(bill.amount)}
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={payingId === bill.id}
                    onClick={() => void handlePayNow(bill)}
                    className="h-7 gap-1 px-2.5 text-[11px]"
                  >
                    <Check className="size-3 text-emerald-600 dark:text-emerald-400" />
                    <span>Bayar</span>
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
