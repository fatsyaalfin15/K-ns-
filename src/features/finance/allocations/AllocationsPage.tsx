import {
  AlertTriangle,
  CheckCircle2,
  Layers,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { CurrencyInput } from '@/components/shared/CurrencyInput'
import { DEFAULT_LARGE_PRESETS } from '@/components/shared/currency-presets'
import { EmptyState } from '@/components/shared/EmptyState'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import type { AllocationEnvelope, CategoryColorKey } from '@/domain/models'
import { useMoneyFormat } from '@/hooks/useMoneyFormat'
import { getCurrentMonthKey } from '@/lib/formatters'
import { cn } from '@/lib/utils'
import type { SaveAllocationPayload } from '@/services/finance.service'
import { actionPopup } from '@/store/action-popup.store'
import { useFinanceStore } from '@/store/finance.store'
import { toast } from '@/store/toast.store'
import { AllocationFormDialog } from './AllocationFormDialog'

const COLOR_BAR_CLASS: Record<CategoryColorKey, string> = {
  emerald: 'bg-emerald-500',
  teal: 'bg-teal-500',
  orange: 'bg-orange-500',
  sky: 'bg-sky-500',
  violet: 'bg-violet-500',
  rose: 'bg-rose-500',
  indigo: 'bg-indigo-500',
  amber: 'bg-amber-500',
  blue: 'bg-blue-500',
  slate: 'bg-slate-500',
}

const COLOR_BADGE_CLASS: Record<CategoryColorKey, string> = {
  emerald: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400',
  teal: 'bg-teal-500/12 text-teal-600 dark:text-teal-400',
  orange: 'bg-orange-500/12 text-orange-600 dark:text-orange-400',
  sky: 'bg-sky-500/12 text-sky-600 dark:text-sky-400',
  violet: 'bg-violet-500/12 text-violet-600 dark:text-violet-400',
  rose: 'bg-rose-500/12 text-rose-600 dark:text-rose-400',
  indigo: 'bg-indigo-500/12 text-indigo-600 dark:text-indigo-400',
  amber: 'bg-amber-500/12 text-amber-600 dark:text-amber-400',
  blue: 'bg-blue-500/12 text-blue-600 dark:text-blue-400',
  slate: 'bg-slate-500/12 text-slate-600 dark:text-slate-400',
}

const PRESET_TEMPLATES: {
  id: string
  label: string
  desc: string
  items: SaveAllocationPayload[]
}[] = [
  {
    id: '50-30-20',
    label: '50 / 30 / 20 (Klasik)',
    desc: '50% Kebutuhan, 30% Gaya Hidup, 20% Tabungan',
    items: [
      {
        name: 'Kebutuhan Pokok',
        percentage: 50,
        color: 'indigo',
        note: 'Makan, tempat tinggal, transportasi, tagihan wajib',
      },
      {
        name: 'Keinginan & Gaya Hidup',
        percentage: 30,
        color: 'amber',
        note: 'Hiburan, nongkrong, belanja non-primer, hobi',
      },
      {
        name: 'Tabungan & Dana Darurat',
        percentage: 20,
        color: 'emerald',
        note: 'Dana darurat, investasi, target masa depan',
      },
    ],
  },
  {
    id: '40-30-20-10',
    label: '40 / 30 / 20 / 10 (Seimbang)',
    desc: '40% Pokok, 30% Cicilan/Gaya Hidup, 20% Tabungan, 10% Berbagi',
    items: [
      {
        name: 'Kebutuhan Harian',
        percentage: 40,
        color: 'indigo',
        note: 'Makan, transport, listrik & kebutuhan inti',
      },
      {
        name: 'Gaya Hidup & Cicilan',
        percentage: 30,
        color: 'sky',
        note: 'Hiburan, langganan, atau cicilan produktif',
      },
      {
        name: 'Tabungan & Investasi',
        percentage: 20,
        color: 'emerald',
        note: 'Dana darurat & aset jangka panjang',
      },
      {
        name: 'Orang Tua & Sedekah',
        percentage: 10,
        color: 'rose',
        note: 'Keluarga, zakat, donasi sosial',
      },
    ],
  },
]

export function AllocationsPage() {
  const allocations = useFinanceStore((s) => s.allocations)
  const transactions = useFinanceStore((s) => s.transactions)
  const monthlyIncomeTarget = useFinanceStore((s) => s.monthlyIncomeTarget)
  const hasLoaded = useFinanceStore((s) => s.hasLoaded)
  const loadFinance = useFinanceStore((s) => s.loadFinance)
  const setMonthlyIncomeTarget = useFinanceStore((s) => s.setMonthlyIncomeTarget)
  const deleteAllocation = useFinanceStore((s) => s.deleteAllocation)
  const applyAllocationPreset = useFinanceStore((s) => s.applyAllocationPreset)
  const { formatMoney } = useMoneyFormat()

  const [incomeInput, setIncomeInput] = useState<number>(
    monthlyIncomeTarget > 0 ? monthlyIncomeTarget : Number.NaN,
  )
  const [syncedTarget, setSyncedTarget] = useState<number>(monthlyIncomeTarget)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingEnvelope, setEditingEnvelope] = useState<AllocationEnvelope | null>(
    null,
  )
  const [currentMonth] = useState(() => getCurrentMonthKey())

  if (syncedTarget !== monthlyIncomeTarget) {
    setSyncedTarget(monthlyIncomeTarget)
    setIncomeInput(monthlyIncomeTarget > 0 ? monthlyIncomeTarget : Number.NaN)
  }

  useEffect(() => {
    if (!hasLoaded) {
      void loadFinance()
    }
  }, [hasLoaded, loadFinance])

  const actualMonthIncome = useMemo(() => {
    return transactions
      .filter(
        (tx) => tx.type === 'income' && tx.date.slice(0, 7) === currentMonth,
      )
      .reduce((sum, tx) => sum + tx.amount, 0)
  }, [transactions, currentMonth])

  const totalPct = useMemo(
    () => allocations.reduce((sum, a) => sum + a.percentage, 0),
    [allocations],
  )
  const remainingPct = 100 - totalPct
  const effectiveIncome = Number.isFinite(incomeInput) && incomeInput > 0 ? incomeInput : 0
  const allocatedAmount = Math.round((effectiveIncome * totalPct) / 100)
  const unallocatedAmount = effectiveIncome - allocatedAmount

  const handleSaveIncome = async () => {
    await setMonthlyIncomeTarget(effectiveIncome)
    toast.success('Pemasukan bulanan disimpan', {
      description: formatMoney(effectiveIncome),
    })
  }

  const handleUseActualIncome = async () => {
    setIncomeInput(actualMonthIncome)
    await setMonthlyIncomeTarget(actualMonthIncome)
    toast.success('Diisi dari pemasukan bulan ini', {
      description: formatMoney(actualMonthIncome),
    })
  }

  const handleApplyPreset = async (preset: (typeof PRESET_TEMPLATES)[number]) => {
    await applyAllocationPreset(preset.items)
    actionPopup.added('Template Alokasi Diterapkan', preset.label)
  }

  const handleDelete = async (env: AllocationEnvelope) => {
    await deleteAllocation(env.id)
    actionPopup.deleted('Pos Dana Berhasil Dihapus', {
      description: `${env.name} (${env.percentage}%)`,
    })
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-foreground sm:text-xl">
            Alokasi Gaji &amp; Pos Dana
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground sm:text-[13px]">
            Bagi rencana pemasukan bulanan ke beberapa pos pengeluaran &amp; tabungan (mis. metode 50/30/20).
          </p>
        </div>

        <Button
          type="button"
          size="sm"
          onClick={() => {
            setEditingEnvelope(null)
            setDialogOpen(true)
          }}
        >
          <Plus className="size-3.5" />
          <span>Tambah Pos Dana</span>
        </Button>
      </div>

      {/* Monthly Income Input Card */}
      <Card className="p-4 sm:p-5 space-y-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex-1 max-w-md space-y-1.5">
            <Label htmlFor="alloc-income">Rencana Pemasukan / Gaji Bulanan</Label>
            <CurrencyInput
              id="alloc-income"
              value={incomeInput}
              onChange={setIncomeInput}
              placeholder="Masukkan pemasukan bulanan"
              presets={DEFAULT_LARGE_PRESETS}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {actualMonthIncome > 0 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void handleUseActualIncome()}
              >
                <Sparkles className="size-3.5 text-primary" />
                <span>Pakai Pemasukan Bulan Ini ({formatMoney(actualMonthIncome)})</span>
              </Button>
            )}
            <Button
              type="button"
              size="sm"
              onClick={() => void handleSaveIncome()}
            >
              Simpan Nominal
            </Button>
          </div>
        </div>

        {/* Stacked Allocation Bar */}
        <div className="space-y-2 border-t border-border pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-medium text-foreground">
              Total Terbagi: <strong className="num-tabular">{totalPct}%</strong>{' '}
              ({formatMoney(allocatedAmount)})
            </span>
            {totalPct === 100 ? (
              <Badge variant="positive" className="gap-1">
                <CheckCircle2 className="size-3" />
                Pas 100% teralokasi
              </Badge>
            ) : totalPct > 100 ? (
              <Badge variant="negative" className="gap-1">
                <AlertTriangle className="size-3" />
                Kelebihan {totalPct - 100}%
              </Badge>
            ) : (
              <Badge variant="outline" className="num-tabular">
                Sisa belum dibagi: {remainingPct}% ({formatMoney(unallocatedAmount)})
              </Badge>
            )}
          </div>

          <div className="flex h-3 w-full overflow-hidden rounded-full bg-muted">
            {allocations.map((env) => (
              <div
                key={env.id}
                style={{ width: `${Math.min(100, env.percentage)}%` }}
                title={`${env.name}: ${env.percentage}%`}
                className={cn(
                  'h-full transition-all duration-300 first:rounded-l-full last:rounded-r-full',
                  COLOR_BAR_CLASS[env.color],
                )}
              />
            ))}
          </div>
        </div>
      </Card>

      {/* Quick Presets */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {PRESET_TEMPLATES.map((preset) => (
          <Card
            key={preset.id}
            className="flex items-center justify-between gap-3 p-3.5 sm:p-4"
          >
            <div className="min-w-0">
              <p className="text-xs font-semibold text-foreground">{preset.label}</p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">{preset.desc}</p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void handleApplyPreset(preset)}
              className="shrink-0 h-8 text-xs"
            >
              Terapkan
            </Button>
          </Card>
        ))}
      </div>

      {/* Allocation Envelopes Grid */}
      {allocations.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="Belum ada pos alokasi gaji"
          description="Pilih salah satu template populer di atas atau buat pos dana kustom sesuai kebutuhan Anda."
          action={
            <Button
              type="button"
              size="sm"
              onClick={() => {
                setEditingEnvelope(null)
                setDialogOpen(true)
              }}
            >
              <Plus className="size-3.5" />
              Buat Pos Pertama
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {allocations.map((env) => {
            const nominal = Math.round((effectiveIncome * env.percentage) / 100)
            return (
              <Card key={env.id} className="flex flex-col justify-between p-5">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={cn(
                          'flex size-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold num-tabular',
                          COLOR_BADGE_CLASS[env.color],
                        )}
                      >
                        {env.percentage}%
                      </span>
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-semibold text-foreground">
                          {env.name}
                        </h3>
                        <p className="text-[11px] text-muted-foreground">
                          Jatah bulanan
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-0.5">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setEditingEnvelope(env)
                          setDialogOpen(true)
                        }}
                        aria-label="Edit pos dana"
                      >
                        <Pencil className="size-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => void handleDelete(env)}
                        aria-label="Hapus pos dana"
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </div>

                  <p className="text-xl font-bold tracking-tight text-foreground num-tabular">
                    {formatMoney(nominal)}
                  </p>

                  {env.note && (
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {env.note}
                    </p>
                  )}
                </div>

                <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    style={{ width: `${Math.min(100, env.percentage)}%` }}
                    className={cn('h-full rounded-full', COLOR_BAR_CLASS[env.color])}
                  />
                </div>
              </Card>
            )
          })}
        </div>
      )}

      <AllocationFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editingEnvelope={editingEnvelope}
        remainingPct={
          editingEnvelope
            ? remainingPct + editingEnvelope.percentage
            : remainingPct
        }
      />
    </div>
  )
}
