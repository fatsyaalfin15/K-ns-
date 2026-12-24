import {
  CheckCircle2,
  Clock,
  Pencil,
  Plus,
  ShoppingBag,
  ShoppingCart,
  Trash2,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { EmptyState } from '@/components/shared/EmptyState'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { WishlistItem, WishlistPriority } from '@/domain/models'
import { toLocalDateKey } from '@/domain/utils/streak'
import { useMoneyFormat } from '@/hooks/useMoneyFormat'
import { formatDateShort } from '@/lib/formatters'
import { cn } from '@/lib/utils'
import { actionPopup } from '@/store/action-popup.store'
import { useFinanceStore } from '@/store/finance.store'
import { WishlistFormDialog } from './WishlistFormDialog'

type WishlistTab = 'all' | 'waiting' | 'ready' | 'purchased'

const PRIORITY_BADGE: Record<
  WishlistPriority,
  { label: string; variant: 'negative' | 'warning' | 'outline' }
> = {
  high: { label: 'Prioritas Tinggi', variant: 'negative' },
  medium: { label: 'Sedang', variant: 'warning' },
  low: { label: 'Rendah', variant: 'outline' },
}

export function WishlistPage() {
  const wishlist = useFinanceStore((s) => s.wishlist)
  const categories = useFinanceStore((s) => s.categories)
  const hasLoaded = useFinanceStore((s) => s.hasLoaded)
  const loadFinance = useFinanceStore((s) => s.loadFinance)
  const markWishlistPurchased = useFinanceStore((s) => s.markWishlistPurchased)
  const markWishlistReady = useFinanceStore((s) => s.markWishlistReady)
  const deleteWishlistItem = useFinanceStore((s) => s.deleteWishlistItem)
  const { formatMoney } = useMoneyFormat()

  const [todayKey] = useState(() => toLocalDateKey())
  const [tab, setTab] = useState<WishlistTab>('all')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<WishlistItem | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  useEffect(() => {
    if (!hasLoaded) {
      void loadFinance()
    }
  }, [hasLoaded, loadFinance])

  const normalizedItems = useMemo(() => {
    return wishlist.map((item) => {
      const stillCoolingOff =
        item.status === 'waiting' &&
        Boolean(item.coolOffUntil && item.coolOffUntil > todayKey)
      return {
        ...item,
        effectiveStatus:
          item.status === 'purchased'
            ? ('purchased' as const)
            : stillCoolingOff
              ? ('waiting' as const)
              : ('ready' as const),
      }
    })
  }, [wishlist, todayKey])

  const summary = useMemo(() => {
    const active = normalizedItems.filter((i) => i.effectiveStatus !== 'purchased')
    const waitingCount = normalizedItems.filter(
      (i) => i.effectiveStatus === 'waiting',
    ).length
    const purchasedCount = normalizedItems.filter(
      (i) => i.effectiveStatus === 'purchased',
    ).length
    const totalEstimated = active.reduce((s, i) => s + i.estimatedPrice, 0)
    return { activeCount: active.length, waitingCount, purchasedCount, totalEstimated }
  }, [normalizedItems])

  const filtered = useMemo(() => {
    if (tab === 'all') return normalizedItems
    return normalizedItems.filter((i) => i.effectiveStatus === tab)
  }, [normalizedItems, tab])

  const handleBuyNow = async (item: WishlistItem) => {
    setBusyId(item.id)
    try {
      await markWishlistPurchased(item.id, { recordAsExpense: true })
      actionPopup.added(
        'Wishlist Ditandai Terbeli',
        `${item.title} · Otomatis dicatat sebagai pengeluaran`,
      )
    } finally {
      setBusyId(null)
    }
  }

  const handleDelete = async (item: WishlistItem) => {
    await deleteWishlistItem(item.id)
    actionPopup.deleted('Wishlist Berhasil Dihapus', {
      description: item.title,
    })
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-foreground sm:text-xl">
            Wishlist &amp; Rencana Belanja
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground sm:text-[13px]">
            Tampung keinginan belanja dengan aturan tunggu 48 jam agar terhindar dari belanja impulsif.
          </p>
        </div>

        <Button
          type="button"
          size="sm"
          onClick={() => {
            setEditingItem(null)
            setDialogOpen(true)
          }}
        >
          <Plus className="size-3.5" />
          <span>Tambah Wishlist</span>
        </Button>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        <Card className="p-4 sm:p-5">
          <span className="text-xs font-medium text-muted-foreground">
            Estimasi Total Wishlist Aktif
          </span>
          <p className="mt-2 text-xl font-bold text-foreground num-tabular">
            {formatMoney(summary.totalEstimated)}
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            {summary.activeCount} barang belum dibeli
          </p>
        </Card>

        <Card className="p-4 sm:p-5">
          <span className="text-xs font-medium text-muted-foreground">
            Masa Tunggu 48 Jam
          </span>
          <p className="mt-2 text-xl font-bold text-amber-600 dark:text-amber-400 num-tabular">
            {summary.waitingCount} item
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            Sedang ditinjau agar tidak impulsif
          </p>
        </Card>

        <Card className="p-4 sm:p-5">
          <span className="text-xs font-medium text-muted-foreground">
            Sudah Terbeli
          </span>
          <p className="mt-2 text-xl font-bold text-positive num-tabular">
            {summary.purchasedCount} item
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            Tercatat rapi ke pengeluaran
          </p>
        </Card>
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as WishlistTab)}>
        <TabsList>
          <TabsTrigger value="all">Semua ({normalizedItems.length})</TabsTrigger>
          <TabsTrigger value="waiting">Tunda 48 Jam ({summary.waitingCount})</TabsTrigger>
          <TabsTrigger value="ready">Siap Beli</TabsTrigger>
          <TabsTrigger value="purchased">Terbeli ({summary.purchasedCount})</TabsTrigger>
        </TabsList>
      </Tabs>

      {filtered.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="Belum ada daftar wishlist"
          description="Catat barang incaran Anda sebelum checkout agar keuangan tetap terkontrol."
          action={
            <Button
              type="button"
              size="sm"
              onClick={() => {
                setEditingItem(null)
                setDialogOpen(true)
              }}
            >
              <Plus className="size-3.5" />
              Tambah Wishlist Pertama
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((item) => {
            const pMeta = PRIORITY_BADGE[item.priority]
            const isPurchased = item.effectiveStatus === 'purchased'
            const isWaiting = item.effectiveStatus === 'waiting'

            return (
              <Card
                key={item.id}
                className={cn(
                  'flex flex-col justify-between p-4 sm:p-5',
                  isPurchased && 'opacity-75 border-emerald-500/25',
                )}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3
                        className={cn(
                          'text-sm font-semibold text-foreground',
                          isPurchased && 'line-through text-muted-foreground',
                        )}
                      >
                        {item.title}
                      </h3>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        {item.categoryName}
                      </p>
                    </div>
                    <Badge variant={pMeta.variant} className="shrink-0">
                      {pMeta.label}
                    </Badge>
                  </div>

                  <p className="text-lg font-bold text-foreground num-tabular">
                    {formatMoney(item.estimatedPrice)}
                  </p>

                  {isWaiting && item.coolOffUntil && (
                    <div className="flex items-center justify-between gap-2 rounded-lg border border-amber-500/25 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-700 dark:text-amber-300">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="size-3.5 shrink-0" />
                        <span>
                          Tunggu hingga {formatDateShort(item.coolOffUntil)} sebelum beli
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => void markWishlistReady(item.id)}
                        className="font-semibold underline underline-offset-2 cursor-pointer"
                      >
                        Lewati
                      </button>
                    </div>
                  )}

                  {isPurchased && (
                    <Badge variant="positive" className="gap-1">
                      <CheckCircle2 className="size-3" />
                      Sudah dibeli
                    </Badge>
                  )}

                  {item.notes && (
                    <p className="text-xs text-muted-foreground">{item.notes}</p>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-3">
                  {!isPurchased ? (
                    <Button
                      type="button"
                      size="sm"
                      variant={isWaiting ? 'outline' : 'default'}
                      disabled={busyId === item.id}
                      onClick={() => void handleBuyNow(item)}
                      className="h-8 text-xs"
                    >
                      <ShoppingCart className="size-3.5" />
                      <span>
                        {busyId === item.id ? 'Mencatat...' : 'Tandai Dibeli'}
                      </span>
                    </Button>
                  ) : (
                    <span className="text-[11px] text-muted-foreground">
                      Tercatat di riwayat transaksi
                    </span>
                  )}

                  <div className="flex items-center gap-1">
                    {!isPurchased && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setEditingItem(item)
                          setDialogOpen(true)
                        }}
                        aria-label="Edit wishlist"
                      >
                        <Pencil className="size-3.5" />
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => void handleDelete(item)}
                      aria-label="Hapus wishlist"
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

      <WishlistFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        categories={categories}
        editingItem={editingItem}
      />
    </div>
  )
}
