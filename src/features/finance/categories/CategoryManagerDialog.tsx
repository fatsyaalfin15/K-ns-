import { Pencil, Plus, Trash2, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { CategoryColorKey, TransactionCategory } from '@/domain/models'
import { cn } from '@/lib/utils'
import { useFinanceStore } from '@/store/finance.store'
import { actionPopup } from '@/store/action-popup.store'
import { toast } from '@/store/toast.store'
import {
  CATEGORY_COLOR_OPTIONS,
  CATEGORY_ICON_OPTIONS,
  getCategoryColorClass,
  getCategoryIcon,
} from '../finance-meta'

interface CategoryManagerDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialType?: 'expense' | 'income'
}

export function CategoryManagerDialog({
  open,
  onOpenChange,
  initialType = 'expense',
}: CategoryManagerDialogProps) {
  const categories = useFinanceStore((s) => s.categories)
  const createCategory = useFinanceStore((s) => s.createCategory)
  const updateCategory = useFinanceStore((s) => s.updateCategory)
  const deleteCategory = useFinanceStore((s) => s.deleteCategory)

  const [activeType, setActiveType] = useState<'expense' | 'income'>(initialType)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [selectedIcon, setSelectedIcon] = useState('utensils')
  const [selectedColor, setSelectedColor] = useState<CategoryColorKey>('indigo')
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  const filtered = useMemo(
    () => categories.filter((c) => c.type === activeType),
    [categories, activeType],
  )

  const resetForm = (nextType = activeType) => {
    setEditingId(null)
    setName('')
    setSelectedIcon(nextType === 'income' ? 'briefcase' : 'utensils')
    setSelectedColor(nextType === 'income' ? 'emerald' : 'indigo')
    setErrorMsg(null)
  }

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) resetForm(initialType)
    onOpenChange(nextOpen)
  }

  const handleStartEdit = (cat: TransactionCategory) => {
    setEditingId(cat.id)
    setActiveType(cat.type)
    setName(cat.name)
    setSelectedIcon(cat.icon || 'receipt')
    setSelectedColor(cat.color ?? (cat.type === 'income' ? 'emerald' : 'indigo'))
    setErrorMsg(null)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)
    if (name.trim().length < 2) {
      setErrorMsg('Nama kategori minimal 2 karakter.')
      return
    }

    setIsSaving(true)
    try {
      if (editingId) {
        await updateCategory(editingId, {
          name,
          type: activeType,
          icon: selectedIcon,
          color: selectedColor,
        })
        toast.success('Kategori diperbarui', { description: name.trim() })
      } else {
        await createCategory({
          name,
          type: activeType,
          icon: selectedIcon,
          color: selectedColor,
        })
        actionPopup.added('Kategori Berhasil Ditambahkan', name.trim())
      }
      resetForm(activeType)
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menyimpan kategori.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async (cat: TransactionCategory) => {
    setErrorMsg(null)
    try {
      await deleteCategory(cat.id)
      if (editingId === cat.id) resetForm(activeType)
      actionPopup.deleted('Kategori Berhasil Dihapus', { description: cat.name })
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menghapus kategori.')
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-lg max-h-[90dvh] overflow-y-auto">
        <div>
          <DialogTitle>Kelola Kategori Transaksi</DialogTitle>
          <DialogDescription className="mt-1">
            Tambah atau sesuaikan kategori pemasukan dan pengeluaran dengan ikon serta warna pilihan Anda.
          </DialogDescription>
        </div>

        <Tabs
          value={activeType}
          onValueChange={(v) => {
            const next = v as 'expense' | 'income'
            setActiveType(next)
            resetForm(next)
          }}
        >
          <TabsList className="w-full grid grid-cols-2">
            <TabsTrigger value="expense">Pengeluaran</TabsTrigger>
            <TabsTrigger value="income">Pemasukan</TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Create / Edit Form */}
        <form
          onSubmit={(e) => void handleSave(e)}
          className="rounded-xl border border-border bg-muted/30 p-3.5 space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-foreground">
              {editingId ? 'Edit Kategori' : 'Tambah Kategori Baru'}
            </span>
            {editingId && (
              <button
                type="button"
                onClick={() => resetForm(activeType)}
                className="inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="size-3" />
                Batal edit
              </button>
            )}
          </div>

          <div className="flex gap-2">
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={
                activeType === 'expense'
                  ? 'Mis. Cicilan, Pendidikan, Zakat'
                  : 'Mis. Bonus, Dividen, Bisnis'
              }
              className="h-9 text-xs"
            />
            <Button type="submit" size="sm" disabled={isSaving} className="shrink-0 h-9">
              <Plus className="size-3.5" />
              <span>{editingId ? 'Simpan' : 'Tambah'}</span>
            </Button>
          </div>

          {/* Color Swatches */}
          <div className="space-y-1.5">
            <Label className="text-[11px] text-muted-foreground">Warna Ikon</Label>
            <div className="flex flex-wrap items-center gap-2">
              {CATEGORY_COLOR_OPTIONS.map((c) => (
                <button
                  key={c.key}
                  type="button"
                  title={c.label}
                  onClick={() => setSelectedColor(c.key)}
                  className={cn(
                    'size-6 rounded-full transition-transform cursor-pointer',
                    c.swatchClass,
                    selectedColor === c.key
                      ? 'scale-110 ring-2 ring-offset-2 ring-offset-card ring-primary'
                      : 'opacity-80 hover:opacity-100',
                  )}
                />
              ))}
            </div>
          </div>

          {/* Icon Grid Picker */}
          <div className="space-y-1.5">
            <Label className="text-[11px] text-muted-foreground">Pilih Ikon</Label>
            <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-9">
              {CATEGORY_ICON_OPTIONS.map((opt) => {
                const Icon = opt.icon
                const active = selectedIcon === opt.key
                return (
                  <button
                    key={opt.key}
                    type="button"
                    title={opt.label}
                    onClick={() => setSelectedIcon(opt.key)}
                    className={cn(
                      'flex size-8 items-center justify-center rounded-lg border transition-colors cursor-pointer',
                      active
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground',
                    )}
                  >
                    <Icon className="size-3.5" />
                  </button>
                )
              })}
            </div>
          </div>

          {errorMsg && (
            <p className="rounded-lg border border-destructive/30 bg-negative-muted px-2.5 py-1.5 text-[11px] text-negative">
              {errorMsg}
            </p>
          )}
        </form>

        {/* Existing Categories List */}
        <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
          {filtered.map((cat) => {
            const Icon = getCategoryIcon(cat.id, categories)
            const colorClass = getCategoryColorClass(cat.id, categories)
            return (
              <div
                key={cat.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-border bg-card px-3 py-2"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={cn(
                      'flex size-8 shrink-0 items-center justify-center rounded-lg',
                      colorClass,
                    )}
                  >
                    <Icon className="size-3.5" />
                  </span>
                  <span className="truncate text-xs font-medium text-foreground">
                    {cat.name}
                  </span>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-7"
                    onClick={() => handleStartEdit(cat)}
                    aria-label={`Edit kategori ${cat.name}`}
                  >
                    <Pencil className="size-3.5" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-7"
                    onClick={() => void handleDelete(cat)}
                    aria-label={`Hapus kategori ${cat.name}`}
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
      </DialogContent>
    </Dialog>
  )
}
