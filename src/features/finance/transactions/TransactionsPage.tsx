import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  CopyPlus,
  Paperclip,
  Pencil,
  Plus,
  Receipt,
  Repeat,
  Search,
  Tags,
  Trash2,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { EmptyState } from '@/components/shared/EmptyState'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { Transaction } from '@/domain/models'
import { useMoneyFormat } from '@/hooks/useMoneyFormat'
import { formatDateShort, formatRelativeDay } from '@/lib/formatters'
import { cn } from '@/lib/utils'
import { useFinanceStore } from '@/store/finance.store'
import { actionPopup } from '@/store/action-popup.store'
import { toast } from '@/store/toast.store'
import { CategoryManagerDialog } from '../categories/CategoryManagerDialog'
import {
  getCategoryColorClass,
  getCategoryIcon,
  PAYMENT_METHOD_LABELS,
  RECURRING_INTERVAL_LABELS,
} from '../finance-meta'
import { AttachmentPreviewDialog } from './AttachmentPreviewDialog'
import { TransactionFormDialog } from './TransactionFormDialog'

type FilterType = 'all' | 'income' | 'expense'

export function TransactionsPage() {
  const categories = useFinanceStore((s) => s.categories)
  const transactions = useFinanceStore((s) => s.transactions)
  const hasLoaded = useFinanceStore((s) => s.hasLoaded)
  const loadFinance = useFinanceStore((s) => s.loadFinance)
  const createTransaction = useFinanceStore((s) => s.createTransaction)
  const deleteTransaction = useFinanceStore((s) => s.deleteTransaction)
  const logRecurringOccurrence = useFinanceStore((s) => s.logRecurringOccurrence)
  const { formatMoney } = useMoneyFormat()

  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<FilterType>('all')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [recurringOnly, setRecurringOnly] = useState(false)

  const [dialogOpen, setDialogOpen] = useState(false)
  const [catManagerOpen, setCatManagerOpen] = useState(false)
  const [dialogDefaultType, setDialogDefaultType] = useState<'income' | 'expense'>('expense')
  const [editingTx, setEditingTx] = useState<Transaction | null>(null)
  const [previewTx, setPreviewTx] = useState<Transaction | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  useEffect(() => {
    if (!hasLoaded) {
      void loadFinance()
    }
  }, [hasLoaded, loadFinance])

  const filteredTransactions = useMemo(() => {
    const q = search.trim().toLowerCase()
    return transactions.filter((tx) => {
      if (typeFilter !== 'all' && tx.type !== typeFilter) return false
      if (categoryFilter && tx.categoryId !== categoryFilter) return false
      if (recurringOnly && !tx.isRecurring) return false
      if (q) {
        const match =
          tx.title.toLowerCase().includes(q) ||
          tx.categoryName.toLowerCase().includes(q) ||
          PAYMENT_METHOD_LABELS[tx.paymentMethod].toLowerCase().includes(q) ||
          (tx.notes?.toLowerCase().includes(q) ?? false)
        if (!match) return false
      }
      return true
    })
  }, [transactions, search, typeFilter, categoryFilter, recurringOnly])

  const summary = useMemo(() => {
    let income = 0
    let expense = 0
    for (const tx of filteredTransactions) {
      if (tx.type === 'income') income += tx.amount
      if (tx.type === 'expense') expense += tx.amount
    }
    return { income, expense, net: income - expense }
  }, [filteredTransactions])

  const hasActiveFilter =
    search.trim().length > 0 ||
    typeFilter !== 'all' ||
    Boolean(categoryFilter) ||
    recurringOnly

  const resetFilters = () => {
    setSearch('')
    setTypeFilter('all')
    setCategoryFilter('')
    setRecurringOnly(false)
  }

  const openCreateModal = (type: 'income' | 'expense') => {
    setEditingTx(null)
    setDialogDefaultType(type)
    setDialogOpen(true)
  }

  const openEditModal = (tx: Transaction) => {
    setEditingTx(tx)
    setDialogDefaultType(tx.type === 'income' ? 'income' : 'expense')
    setDialogOpen(true)
  }

  const handleDelete = async (tx: Transaction) => {
    setBusyId(tx.id)
    try {
      await deleteTransaction(tx.id)
      setConfirmDeleteId(null)
      actionPopup.deleted('Transaksi Berhasil Dihapus', {
        description: tx.title,
        action: {
          label: 'Urungkan',
          onClick: async () => {
            await createTransaction({
              type: tx.type,
              title: tx.title,
              amount: tx.amount,
              accountId: tx.accountId,
              toAccountId: tx.toAccountId,
              categoryId: tx.categoryId,
              paymentMethod: tx.paymentMethod,
              date: tx.date,
              notes: tx.notes,
              isRecurring: tx.isRecurring,
              recurringInterval: tx.recurringInterval,
              attachments: tx.attachments,
            })
            toast.success('Transaksi dipulihkan', { description: tx.title })
          },
        },
      })
    } finally {
      setBusyId(null)
    }
  }

  const handleLogRecurring = async (tx: Transaction) => {
    setBusyId(tx.id)
    try {
      await logRecurringOccurrence(tx.id)
      actionPopup.added('Transaksi Berulang Ditambahkan', tx.title)
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-foreground sm:text-xl">
            Transaksi
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground sm:text-[13px]">
            Catat pemasukan, pengeluaran, dan transaksi berulang dengan saldo otomatis.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setCatManagerOpen(true)}
          >
            <Tags className="size-3.5 text-amber-600 dark:text-amber-400" />
            <span>Kategori</span>
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => openCreateModal('expense')}
          >
            <Plus className="size-3.5" />
            <span>Catat Transaksi</span>
          </Button>
        </div>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Card className="p-4">
          <span className="text-xs font-medium text-muted-foreground">
            Pemasukan (Terfilter)
          </span>
          <p className="mt-1.5 text-lg font-semibold text-positive num-tabular">
            {formatMoney(summary.income, { showSign: summary.income > 0 })}
          </p>
        </Card>
        <Card className="p-4">
          <span className="text-xs font-medium text-muted-foreground">
            Pengeluaran (Terfilter)
          </span>
          <p className="mt-1.5 text-lg font-semibold text-foreground num-tabular">
            {formatMoney(summary.expense)}
          </p>
        </Card>
        <Card className="p-4">
          <span className="text-xs font-medium text-muted-foreground">
            Arus Bersih
          </span>
          <p
            className={cn(
              'mt-1.5 text-lg font-semibold num-tabular',
              summary.net >= 0 ? 'text-foreground' : 'text-negative',
            )}
          >
            {formatMoney(summary.net, { showSign: summary.net > 0 })}
          </p>
        </Card>
      </div>

      {/* Filter Toolbar */}
      <Card className="p-3.5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <Tabs
              value={typeFilter}
              onValueChange={(v) => setTypeFilter(v as FilterType)}
            >
              <TabsList>
                <TabsTrigger value="all">Semua</TabsTrigger>
                <TabsTrigger value="income">Masuk</TabsTrigger>
                <TabsTrigger value="expense">Keluar</TabsTrigger>
              </TabsList>
            </Tabs>

            <Button
              type="button"
              variant={recurringOnly ? 'default' : 'outline'}
              size="sm"
              onClick={() => setRecurringOnly((v) => !v)}
              className="h-8"
            >
              <Repeat className="size-3.5" />
              <span>Berulang</span>
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:flex lg:items-center">
            <div className="relative lg:w-56">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari transaksi..."
                className="h-8 pl-8 text-xs"
              />
            </div>

            <Select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="h-8 text-xs lg:w-44"
              aria-label="Filter kategori"
            >
              <option value="">Semua Kategori</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </Select>

            {hasActiveFilter && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={resetFilters}
                className="h-8 px-2"
              >
                <X className="size-3.5" />
                <span>Reset</span>
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Transactions Ledger */}
      {filteredTransactions.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title={hasActiveFilter ? 'Tidak ada transaksi cocok' : 'Belum ada transaksi'}
          description={
            hasActiveFilter
              ? 'Coba ubah kata kunci pencarian atau reset filter untuk melihat semua riwayat.'
              : 'Mulai catat pemasukan atau pengeluaran pertama Anda untuk melacak arus kas.'
          }
          action={
            hasActiveFilter ? (
              <Button type="button" variant="outline" size="sm" onClick={resetFilters}>
                Reset Filter
              </Button>
            ) : (
              <Button
                type="button"
                size="sm"
                onClick={() => openCreateModal('expense')}
              >
                <Plus className="size-3.5" />
                Catat Transaksi Pertama
              </Button>
            )
          }
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="divide-y divide-border">
            {filteredTransactions.map((tx) => {
              const Icon = getCategoryIcon(tx.categoryId, categories)
              const iconColorClass = getCategoryColorClass(tx.categoryId, categories)
              const isIncome = tx.type === 'income'
              const isTransfer = tx.type === 'transfer'
              const isConfirmingDelete = confirmDeleteId === tx.id

              return (
                <div
                  key={tx.id}
                  className="flex flex-col gap-2.5 px-4 py-3.5 transition-colors hover:bg-muted/30 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className={cn(
                        'mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl',
                        iconColorClass,
                      )}
                    >
                      <Icon className="size-4" />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="truncate text-[13px] font-medium text-foreground">
                          {tx.title}
                        </p>
                        {tx.isRecurring && (
                          <Badge variant="outline" className="gap-1 text-[10px]">
                            <Repeat className="size-2.5" />
                            {tx.recurringInterval
                              ? RECURRING_INTERVAL_LABELS[tx.recurringInterval]
                              : 'Berulang'}
                          </Badge>
                        )}
                        {tx.attachments && tx.attachments.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setPreviewTx(tx)}
                            className="inline-flex items-center gap-1 rounded-md bg-indigo-500/12 px-2 py-0.5 text-[10px] font-medium text-indigo-600 transition-colors hover:bg-indigo-500/20 dark:bg-indigo-400/15 dark:text-indigo-400 cursor-pointer"
                          >
                            <Paperclip className="size-2.5" />
                            <span>{tx.attachments.length} bukti</span>
                          </button>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-muted-foreground">
                        <span>{tx.categoryName}</span>
                        <span>·</span>
                        <span>{PAYMENT_METHOD_LABELS[tx.paymentMethod]}</span>
                        <span>·</span>
                        <span title={formatDateShort(tx.date)}>
                          {formatRelativeDay(tx.date)}
                        </span>
                      </div>

                      {tx.notes && (
                        <p className="truncate text-[11px] text-muted-foreground/80">
                          {tx.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Right: Amount & Actions */}
                  <div className="flex items-center justify-between gap-3 pl-12 sm:justify-end sm:pl-0 shrink-0">
                    <div className="flex items-center gap-1">
                      {isIncome ? (
                        <ArrowDownLeft className="size-3.5 text-positive" />
                      ) : isTransfer ? (
                        <ArrowLeftRight className="size-3.5 text-muted-foreground" />
                      ) : (
                        <ArrowUpRight className="size-3.5 text-muted-foreground" />
                      )}
                      <span
                        className={cn(
                          'text-sm font-semibold num-tabular',
                          isIncome
                            ? 'text-positive'
                            : isTransfer
                              ? 'text-muted-foreground'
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

                    <div className="flex items-center gap-1">
                      {tx.isRecurring && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          disabled={busyId === tx.id}
                          onClick={() => void handleLogRecurring(tx)}
                          title="Catat kejadian berulang hari ini"
                          aria-label="Catat kejadian berulang hari ini"
                        >
                          <CopyPlus className="size-3.5" />
                        </Button>
                      )}

                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditModal(tx)}
                        title="Edit transaksi"
                        aria-label="Edit transaksi"
                      >
                        <Pencil className="size-3.5" />
                      </Button>

                      {isConfirmingDelete ? (
                        <div className="flex items-center gap-1">
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            disabled={busyId === tx.id}
                            onClick={() => void handleDelete(tx)}
                            className="h-7 px-2 text-[11px]"
                          >
                            Hapus
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setConfirmDeleteId(null)}
                            className="h-7 px-1.5 text-[11px]"
                          >
                            Batal
                          </Button>
                        </div>
                      ) : (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => setConfirmDeleteId(tx.id)}
                          title="Hapus transaksi"
                          aria-label="Hapus transaksi"
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
          <div className="border-t border-border bg-muted/20 px-5 py-2.5 text-xs text-muted-foreground">
            Menampilkan {filteredTransactions.length} dari {transactions.length} transaksi
            tersimpan lokal (IndexedDB).
          </div>
        </Card>
      )}

      <TransactionFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        categories={categories}
        editingTransaction={editingTx}
        defaultType={dialogDefaultType}
      />

      <CategoryManagerDialog
        open={catManagerOpen}
        onOpenChange={setCatManagerOpen}
      />

      <AttachmentPreviewDialog
        open={Boolean(previewTx)}
        onOpenChange={(isOpen) => {
          if (!isOpen) setPreviewTx(null)
        }}
        transactionTitle={previewTx?.title ?? ''}
        attachments={previewTx?.attachments ?? []}
      />
    </div>
  )
}
