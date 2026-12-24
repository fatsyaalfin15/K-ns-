import {
  ArrowDownLeft,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  HandCoins,
  Pencil,
  Plus,
  Scale,
  Trash2,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { EmptyState } from '@/components/shared/EmptyState'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { DebtRecord } from '@/domain/models'
import { useMoneyFormat } from '@/hooks/useMoneyFormat'
import { formatDateShort } from '@/lib/formatters'
import { cn } from '@/lib/utils'
import { useFinanceStore } from '@/store/finance.store'
import { actionPopup } from '@/store/action-popup.store'
import { toast } from '@/store/toast.store'
import { DebtFormDialog } from './DebtFormDialog'
import { DebtPaymentDialog } from './DebtPaymentDialog'

type DebtTab = 'all' | 'receivable' | 'payable' | 'settled'

const STATUS_BADGE: Record<
  DebtRecord['status'],
  { label: string; variant: 'outline' | 'warning' | 'positive' }
> = {
  open: { label: 'Belum Lunas', variant: 'outline' },
  partial: { label: 'Dicicil', variant: 'warning' },
  settled: { label: 'Lunas', variant: 'positive' },
}

export function DebtsPage() {
  const debts = useFinanceStore((s) => s.debts)
  const transactions = useFinanceStore((s) => s.transactions)
  const hasLoaded = useFinanceStore((s) => s.hasLoaded)
  const loadFinance = useFinanceStore((s) => s.loadFinance)
  const createDebt = useFinanceStore((s) => s.createDebt)
  const deleteDebt = useFinanceStore((s) => s.deleteDebt)
  const { formatMoney } = useMoneyFormat()

  const [tab, setTab] = useState<DebtTab>('all')
  const [formOpen, setFormOpen] = useState(false)
  const [editingDebt, setEditingDebt] = useState<DebtRecord | null>(null)
  const [payingDebt, setPayingDebt] = useState<DebtRecord | null>(null)

  useEffect(() => {
    if (!hasLoaded) {
      void loadFinance()
    }
  }, [hasLoaded, loadFinance])

  const summary = useMemo(() => {
    const totalAssets = transactions.reduce((sum, tx) => {
      if (tx.type === 'income') return sum + tx.amount
      if (tx.type === 'expense') return sum - tx.amount
      return sum
    }, 0)

    let totalReceivable = 0
    let totalPayable = 0

    for (const d of debts) {
      const rem = Math.max(0, d.totalAmount - d.paidAmount)
      if (d.direction === 'receivable') totalReceivable += rem
      else totalPayable += rem
    }

    const netWorth = totalAssets + totalReceivable - totalPayable
    return { totalAssets, totalReceivable, totalPayable, netWorth }
  }, [transactions, debts])

  const filteredDebts = useMemo(() => {
    return debts.filter((d) => {
      if (tab === 'receivable') return d.direction === 'receivable' && d.status !== 'settled'
      if (tab === 'payable') return d.direction === 'payable' && d.status !== 'settled'
      if (tab === 'settled') return d.status === 'settled'
      return true
    })
  }, [debts, tab])

  const handleDelete = async (debt: DebtRecord) => {
    await deleteDebt(debt.id)
    actionPopup.deleted('Catatan Berhasil Dihapus', {
      description: `${debt.personName} · ${debt.title}`,
      action: {
        label: 'Urungkan',
        onClick: async () => {
          await createDebt({
            direction: debt.direction,
            personName: debt.personName,
            title: debt.title,
            totalAmount: debt.totalAmount,
            paidAmount: debt.paidAmount,
            dueDate: debt.dueDate,
            notes: debt.notes,
          })
          toast.success('Catatan dipulihkan')
        },
      },
    })
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-foreground sm:text-xl">
            Utang, Piutang &amp; Kekayaan Bersih
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground sm:text-[13px]">
            Pantau split bill, pinjaman, cicilan, serta posisi Net Worth (Aset + Piutang − Utang).
          </p>
        </div>

        <Button
          type="button"
          size="sm"
          onClick={() => {
            setEditingDebt(null)
            setFormOpen(true)
          }}
        >
          <Plus className="size-3.5" />
          <span>Catat Baru</span>
        </Button>
      </div>

      {/* Net Worth & Debt Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">
              Kekayaan Bersih (Net Worth)
            </span>
            <span className="flex size-8 items-center justify-center rounded-xl bg-indigo-500/12 text-indigo-600 dark:bg-indigo-400/15 dark:text-indigo-400">
              <Scale className="size-4" />
            </span>
          </div>
          <p className="mt-2.5 text-xl font-bold text-foreground num-tabular">
            {formatMoney(summary.netWorth)}
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground num-tabular">
            Aset akun {formatMoney(summary.totalAssets)}
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">
              Piutang (Akan Diterima)
            </span>
            <span className="flex size-8 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-600 dark:bg-emerald-400/15 dark:text-emerald-400">
              <ArrowDownLeft className="size-4" />
            </span>
          </div>
          <p className="mt-2.5 text-xl font-bold text-positive num-tabular">
            {formatMoney(summary.totalReceivable)}
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            Uang Anda di pihak lain
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">
              Utang (Harus Dibayar)
            </span>
            <span className="flex size-8 items-center justify-center rounded-xl bg-rose-500/12 text-rose-600 dark:bg-rose-400/15 dark:text-rose-400">
              <ArrowUpRight className="size-4" />
            </span>
          </div>
          <p className="mt-2.5 text-xl font-bold text-negative num-tabular">
            {formatMoney(summary.totalPayable)}
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            Kewajiban &amp; cicilan berjalan
          </p>
        </Card>
      </div>

      {/* Filter Tabs */}
      <Tabs value={tab} onValueChange={(v) => setTab(v as DebtTab)}>
        <TabsList>
          <TabsTrigger value="all">Semua ({debts.length})</TabsTrigger>
          <TabsTrigger value="receivable">Piutang</TabsTrigger>
          <TabsTrigger value="payable">Utang</TabsTrigger>
          <TabsTrigger value="settled">Lunas</TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Debt List */}
      {filteredDebts.length === 0 ? (
        <EmptyState
          icon={HandCoins}
          title="Belum ada catatan di kategori ini"
          description="Catat pinjaman, cicilan, atau patungan agar tidak terlewat saat penagihan maupun pelunasan."
          action={
            <Button
              type="button"
              size="sm"
              onClick={() => {
                setEditingDebt(null)
                setFormOpen(true)
              }}
            >
              <Plus className="size-3.5" />
              Catat Utang / Piutang
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredDebts.map((debt) => {
            const isReceivable = debt.direction === 'receivable'
            const remaining = Math.max(0, debt.totalAmount - debt.paidAmount)
            const pct =
              debt.totalAmount > 0
                ? Math.min(100, Math.round((debt.paidAmount / debt.totalAmount) * 100))
                : 0
            const badge = STATUS_BADGE[debt.status]

            return (
              <Card key={debt.id} className="flex flex-col justify-between p-5">
                <div className="space-y-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={cn(
                          'flex size-9 shrink-0 items-center justify-center rounded-xl',
                          isReceivable
                            ? 'bg-emerald-500/12 text-emerald-600 dark:bg-emerald-400/15 dark:text-emerald-400'
                            : 'bg-rose-500/12 text-rose-600 dark:bg-rose-400/15 dark:text-rose-400',
                        )}
                      >
                        {isReceivable ? (
                          <ArrowDownLeft className="size-4" />
                        ) : (
                          <ArrowUpRight className="size-4" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {debt.personName}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {debt.title}
                        </p>
                      </div>
                    </div>

                    <Badge variant={badge.variant}>{badge.label}</Badge>
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-baseline justify-between text-xs">
                      <span className="font-semibold text-foreground num-tabular">
                        Sisa {formatMoney(remaining)}
                      </span>
                      <span className="text-muted-foreground num-tabular">
                        dari {formatMoney(debt.totalAmount)} ({pct}%)
                      </span>
                    </div>
                    <Progress
                      value={pct}
                      indicatorClassName={
                        debt.status === 'settled'
                          ? 'bg-emerald-500'
                          : isReceivable
                            ? 'bg-emerald-500'
                            : 'bg-rose-500'
                      }
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
                    <span>
                      {isReceivable ? 'Piutang (Orang Lain)' : 'Utang (Saya)'}
                    </span>
                    {debt.dueDate && (
                      <span className="inline-flex items-center gap-1 num-tabular">
                        <Calendar className="size-3" />
                        Jatuh tempo {formatDateShort(debt.dueDate)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-border/70 pt-3">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={debt.status === 'settled'}
                    onClick={() => setPayingDebt(debt)}
                    className="h-7 text-xs"
                  >
                    <CheckCircle2 className="size-3" />
                    <span>
                      {debt.status === 'settled'
                        ? 'Sudah Lunas'
                        : isReceivable
                          ? 'Catat Terima'
                          : 'Bayar / Cicil'}
                    </span>
                  </Button>

                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        setEditingDebt(debt)
                        setFormOpen(true)
                      }}
                      aria-label="Edit catatan"
                    >
                      <Pencil className="size-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => void handleDelete(debt)}
                      aria-label="Hapus catatan"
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

      <DebtFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        editingDebt={editingDebt}
      />

      <DebtPaymentDialog
        open={Boolean(payingDebt)}
        onOpenChange={(isOpen) => {
          if (!isOpen) setPayingDebt(null)
        }}
        debt={payingDebt}
      />
    </div>
  )
}
