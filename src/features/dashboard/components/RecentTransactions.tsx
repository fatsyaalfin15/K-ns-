import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight, Paperclip, Receipt } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { EmptyState } from '@/components/shared/EmptyState'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { Transaction } from '@/domain/models'
import {
  getCategoryColorClass,
  getCategoryIcon,
  PAYMENT_METHOD_LABELS,
} from '@/features/finance/finance-meta'
import { AttachmentPreviewDialog } from '@/features/finance/transactions/AttachmentPreviewDialog'
import { useMoneyFormat } from '@/hooks/useMoneyFormat'
import { formatRelativeDay } from '@/lib/formatters'
import { cn } from '@/lib/utils'
import { useFinanceStore } from '@/store/finance.store'

interface RecentTransactionsProps {
  transactions: Transaction[]
}

type TxFilter = 'all' | 'income' | 'expense'

export function RecentTransactions({ transactions }: RecentTransactionsProps) {
  const [filter, setFilter] = useState<TxFilter>('all')
  const [previewTx, setPreviewTx] = useState<Transaction | null>(null)
  const categories = useFinanceStore((s) => s.categories)
  const { formatMoney } = useMoneyFormat()

  const filtered = useMemo(() => {
    if (filter === 'all') return transactions
    return transactions.filter((t) => t.type === filter)
  }, [transactions, filter])

  return (
    <Card className="flex flex-col">
      <CardHeader className="flex-row flex-wrap items-center justify-between gap-2 space-y-0">
        <div>
          <CardTitle>Transaksi Terbaru</CardTitle>
          <CardDescription>Aktivitas pemasukan &amp; pengeluaran terakhir</CardDescription>
        </div>

        <Tabs value={filter} onValueChange={(v) => setFilter(v as TxFilter)}>
          <TabsList>
            <TabsTrigger value="all">Semua</TabsTrigger>
            <TabsTrigger value="income">Masuk</TabsTrigger>
            <TabsTrigger value="expense">Keluar</TabsTrigger>
          </TabsList>
        </Tabs>
      </CardHeader>

      <CardContent className="flex-1">
        {filtered.length === 0 ? (
          <EmptyState
            icon={Receipt}
            title="Belum ada transaksi"
            description="Tidak ada transaksi pada filter yang dipilih."
            className="py-8"
          />
        ) : (
          <ul className="divide-y divide-border/70">
            {filtered.map((tx) => {
              const Icon = getCategoryIcon(tx.categoryId, categories)
              const colorClass = getCategoryColorClass(tx.categoryId, categories)
              const isIncome = tx.type === 'income'
              const isTransfer = tx.type === 'transfer'
              return (
                <li
                  key={tx.id}
                  className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-0"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={cn(
                        'flex size-9 shrink-0 items-center justify-center rounded-xl',
                        colorClass,
                      )}
                    >
                      <Icon className="size-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate text-[13px] font-medium text-foreground">
                          {tx.title}
                        </p>
                        {tx.attachments && tx.attachments.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setPreviewTx(tx)}
                            title="Lihat bukti transaksi"
                            className="inline-flex shrink-0 items-center gap-0.5 rounded bg-indigo-500/12 px-1.5 py-0.5 text-[10px] font-medium text-indigo-600 hover:bg-indigo-500/20 dark:text-indigo-400 cursor-pointer"
                          >
                            <Paperclip className="size-2.5" />
                            <span>{tx.attachments.length}</span>
                          </button>
                        )}
                      </div>
                      <p className="truncate text-[11px] text-muted-foreground">
                        {tx.categoryName} · {PAYMENT_METHOD_LABELS[tx.paymentMethod]} ·{' '}
                        {formatRelativeDay(tx.date)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {isIncome ? (
                      <ArrowDownLeft className="size-3.5 text-positive" />
                    ) : isTransfer ? (
                      <ArrowLeftRight className="size-3.5 text-blue-500" />
                    ) : (
                      <ArrowUpRight className="size-3.5 text-rose-500" />
                    )}
                    <span
                      className={cn(
                        'text-[13px] font-semibold num-tabular',
                        isIncome
                          ? 'text-positive'
                          : isTransfer
                            ? 'text-blue-600 dark:text-blue-400'
                            : 'text-foreground',
                      )}
                    >
                      {isTransfer
                        ? formatMoney(tx.amount)
                        : formatMoney(isIncome ? tx.amount : -tx.amount, {
                            showSign: isIncome,
                          })}
                    </span>
                  </div>
                </li>
              )
            })}
          </ul>
        )}

        <div className="mt-4 flex items-center justify-between border-t border-border/70 pt-3 text-xs">
          <span className="text-muted-foreground">
            {filtered.length} transaksi terakhir
          </span>
          <Link
            to="/finance/transactions"
            className="font-semibold text-primary transition-opacity hover:opacity-80"
          >
            Lihat semua →
          </Link>
        </div>
      </CardContent>

      <AttachmentPreviewDialog
        open={Boolean(previewTx)}
        onOpenChange={(isOpen) => {
          if (!isOpen) setPreviewTx(null)
        }}
        transactionTitle={previewTx?.title ?? ''}
        attachments={previewTx?.attachments ?? []}
      />
    </Card>
  )
}
