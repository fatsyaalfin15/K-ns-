import {
  BellRing,
  CalendarClock,
  Check,
  CheckCircle2,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { EmptyState } from '@/components/shared/EmptyState'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import type { BillCycle, BillSubscription } from '@/domain/models'
import { useMoneyFormat } from '@/hooks/useMoneyFormat'
import { formatMonthYear, getCurrentMonthKey } from '@/lib/formatters'
import { cn } from '@/lib/utils'
import { actionPopup } from '@/store/action-popup.store'
import { useFinanceStore } from '@/store/finance.store'
import { toast } from '@/store/toast.store'
import {
  getCategoryColorClass,
  getCategoryIcon,
  PAYMENT_METHOD_LABELS,
} from '../finance-meta'
import { BillFormDialog } from './BillFormDialog'

const CYCLE_META: Record<BillCycle, { label: string; monthlyFactor: number }> = {
  monthly: { label: 'Bulanan', monthlyFactor: 1 },
  yearly: { label: 'Tahunan', monthlyFactor: 1 / 12 },
  weekly: { label: 'Mingguan', monthlyFactor: 4 },
}

export function BillsPage() {
  const bills = useFinanceStore((s) => s.bills)
  const categories = useFinanceStore((s) => s.categories)
  const hasLoaded = useFinanceStore((s) => s.hasLoaded)
  const loadFinance = useFinanceStore((s) => s.loadFinance)
  const payBillForMonth = useFinanceStore((s) => s.payBillForMonth)
  const unmarkBillPaid = useFinanceStore((s) => s.unmarkBillPaid)
  const deleteBill = useFinanceStore((s) => s.deleteBill)
  const { formatMoney } = useMoneyFormat()

  const [currentMonth] = useState(() => getCurrentMonthKey())
  const [todayDay] = useState(() => new Date().getDate())
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingBill, setEditingBill] = useState<BillSubscription | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  useEffect(() => {
    if (!hasLoaded) {
      void loadFinance()
    }
  }, [hasLoaded, loadFinance])

  const summary = useMemo(() => {
    let monthlyEquivalent = 0
    let paidAmount = 0
    let unpaidAmount = 0
    let paidCount = 0

    for (const bill of bills) {
      monthlyEquivalent += Math.round(
        bill.amount * CYCLE_META[bill.cycle].monthlyFactor,
      )
      if (bill.lastPaidMonth === currentMonth) {
        paidAmount += bill.amount
        paidCount += 1
      } else {
        unpaidAmount += bill.amount
      }
    }

    const paidPct =
      bills.length > 0 ? Math.round((paidCount / bills.length) * 100) : 0

    return {
      monthlyEquivalent,
      paidAmount,
      unpaidAmount,
      paidCount,
      paidPct,
    }
  }, [bills, currentMonth])

  const handlePayNow = async (bill: BillSubscription) => {
    setBusyId(bill.id)
    try {
      await payBillForMonth(bill.id, currentMonth)
      actionPopup.added(
        'Tagihan Berhasil Dibayar',
        `${bill.title} · Otomatis tercatat di Transaksi`,
      )
    } finally {
      setBusyId(null)
    }
  }

  const handleUnmarkPaid = async (bill: BillSubscription) => {
    setBusyId(bill.id)
    try {
      await unmarkBillPaid(bill.id)
      toast.info('Status lunas dibatalkan', { description: bill.title })
    } finally {
      setBusyId(null)
    }
  }

  const handleDelete = async (bill: BillSubscription) => {
    await deleteBill(bill.id)
    actionPopup.deleted('Tagihan Berhasil Dihapus', {
      description: bill.title,
    })
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-foreground sm:text-xl">
            Tagihan &amp; Langganan Rutin
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground sm:text-[13px]">
            Pantau biaya tetap periode {formatMonthYear(currentMonth)} dan catat pembayaran dalam 1 klik.
          </p>
        </div>

        <Button
          type="button"
          size="sm"
          onClick={() => {
            setEditingBill(null)
            setDialogOpen(true)
          }}
        >
          <Plus className="size-3.5" />
          <span>Tambah Tagihan</span>
        </Button>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">
              Estimasi Biaya Tetap / Bulan
            </span>
            <span className="flex size-8 items-center justify-center rounded-xl bg-amber-500/12 text-amber-600 dark:text-amber-400">
              <BellRing className="size-4" />
            </span>
          </div>
          <p className="mt-2.5 text-xl font-bold text-foreground num-tabular">
            {formatMoney(summary.monthlyEquivalent)}
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            {bills.length} tagihan &amp; langganan aktif
          </p>
        </Card>

        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">
              Belum Dibayar Bulan Ini
            </span>
            <span className="flex size-8 items-center justify-center rounded-xl bg-rose-500/12 text-rose-600 dark:text-rose-400">
              <CalendarClock className="size-4" />
            </span>
          </div>
          <p className="mt-2.5 text-xl font-bold text-negative num-tabular">
            {formatMoney(summary.unpaidAmount)}
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            {bills.length - summary.paidCount} tagihan menunggu pembayaran
          </p>
        </Card>

        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">
              Sudah Lunas Bulan Ini
            </span>
            <span className="flex size-8 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="size-4" />
            </span>
          </div>
          <p className="mt-2.5 text-xl font-bold text-positive num-tabular">
            {formatMoney(summary.paidAmount)}
          </p>
          <div className="mt-2 flex items-center gap-2">
            <Progress
              value={summary.paidPct}
              indicatorClassName="bg-emerald-500"
              className="flex-1 h-1.5"
            />
            <span className="text-[11px] font-medium text-muted-foreground num-tabular">
              {summary.paidCount}/{bills.length}
            </span>
          </div>
        </Card>
      </div>

      {/* Bills List */}
      {bills.length === 0 ? (
        <EmptyState
          icon={BellRing}
          title="Belum ada tagihan atau langganan"
          description="Catat tagihan rutin seperti listrik, internet, kos, atau langganan digital agar tidak pernah telat bayar."
          action={
            <Button
              type="button"
              size="sm"
              onClick={() => {
                setEditingBill(null)
                setDialogOpen(true)
              }}
            >
              <Plus className="size-3.5" />
              Tambah Tagihan Pertama
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {bills.map((bill) => {
            const isPaid = bill.lastPaidMonth === currentMonth
            const daysDiff = bill.dueDay - todayDay
            const isOverdue = !isPaid && daysDiff < 0
            const isDueSoon = !isPaid && daysDiff >= 0 && daysDiff <= 5
            const Icon = getCategoryIcon(bill.categoryId, categories)
            const iconColorClass = getCategoryColorClass(bill.categoryId, categories)

            return (
              <Card
                key={bill.id}
                className={cn(
                  'flex flex-col justify-between p-4 sm:p-5 transition-colors',
                  isPaid && 'opacity-80 border-emerald-500/25 bg-emerald-500/[0.02]',
                )}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <span
                        className={cn(
                          'flex size-10 shrink-0 items-center justify-center rounded-xl',
                          iconColorClass,
                        )}
                      >
                        <Icon className="size-4.5" />
                      </span>
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-semibold text-foreground">
                          {bill.title}
                        </h3>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">
                          {bill.categoryName} · {CYCLE_META[bill.cycle].label} ·{' '}
                          {PAYMENT_METHOD_LABELS[bill.paymentMethod]}
                        </p>
                      </div>
                    </div>

                    <Badge
                      variant={
                        isPaid
                          ? 'positive'
                          : isOverdue
                            ? 'negative'
                            : isDueSoon
                              ? 'warning'
                              : 'outline'
                      }
                      className="shrink-0"
                    >
                      {isPaid
                        ? 'Lunas'
                        : isOverdue
                          ? `Lewat ${Math.abs(daysDiff)}h`
                          : daysDiff === 0
                            ? 'Hari Ini'
                            : `Tgl ${bill.dueDay}`}
                    </Badge>
                  </div>

                  <div className="flex items-baseline justify-between">
                    <p className="text-lg font-bold text-foreground num-tabular">
                      {formatMoney(bill.amount)}
                    </p>
                    <span className="text-[11px] text-muted-foreground">
                      Jatuh tempo setiap tanggal {bill.dueDay}
                    </span>
                  </div>

                  {bill.notes && (
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {bill.notes}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-3">
                  {isPaid ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={busyId === bill.id}
                      onClick={() => void handleUnmarkPaid(bill)}
                      className="h-8 text-xs"
                    >
                      <RotateCcw className="size-3.5" />
                      <span>Batalkan Lunas</span>
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      size="sm"
                      disabled={busyId === bill.id}
                      onClick={() => void handlePayNow(bill)}
                      className="h-8 bg-emerald-600 text-xs text-white hover:bg-emerald-700"
                    >
                      <Check className="size-3.5" />
                      <span>{busyId === bill.id ? 'Memproses...' : 'Bayar Bulan Ini'}</span>
                    </Button>
                  )}

                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        setEditingBill(bill)
                        setDialogOpen(true)
                      }}
                      aria-label="Edit tagihan"
                    >
                      <Pencil className="size-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => void handleDelete(bill)}
                      aria-label="Hapus tagihan"
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      <BillFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        categories={categories}
        editingBill={editingBill}
      />
    </div>
  )
}
