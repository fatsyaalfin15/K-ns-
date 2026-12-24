import { zodResolver } from '@hookform/resolvers/zod'
import { FileText, Paperclip, Upload, X } from 'lucide-react'
import { type ChangeEvent, type DragEvent, useEffect, useMemo, useRef, useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { CurrencyInput } from '@/components/shared/CurrencyInput'
import { DEFAULT_TX_PRESETS } from '@/components/shared/currency-presets'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import type {
  PaymentMethod,
  RecurringInterval,
  Transaction,
  TransactionAttachment,
  TransactionCategory,
} from '@/domain/models'
import {
  fileToAttachment,
  formatFileSize,
  isImageAttachment,
  MAX_ATTACHMENTS_PER_TX,
} from '@/lib/attachment-utils'
import { formatIDR, toDateInputValue } from '@/lib/formatters'
import { cn } from '@/lib/utils'
import { useFinanceStore } from '@/store/finance.store'
import { actionPopup } from '@/store/action-popup.store'
import { toast } from '@/store/toast.store'
import { CategoryManagerDialog } from '../categories/CategoryManagerDialog'
import {
  PAYMENT_METHOD_LABELS,
  RECURRING_INTERVAL_LABELS,
  TRANSACTION_TYPE_LABELS,
} from '../finance-meta'
import { type TransactionFormValues, transactionFormSchema } from '../schemas'

type FormTransactionType = 'expense' | 'income'

interface TransactionFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  categories: TransactionCategory[]
  editingTransaction?: Transaction | null
  defaultType?: FormTransactionType
}

const TX_TYPES: FormTransactionType[] = ['expense', 'income']

export function TransactionFormDialog({
  open,
  onOpenChange,
  categories,
  editingTransaction,
  defaultType = 'expense',
}: TransactionFormDialogProps) {
  const createTransaction = useFinanceStore((s) => s.createTransaction)
  const updateTransaction = useFinanceStore((s) => s.updateTransaction)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [catManagerOpen, setCatManagerOpen] = useState(false)
  const [attachments, setAttachments] = useState<TransactionAttachment[]>([])
  const [isDragging, setIsDragging] = useState(false)
  const [isProcessingFile, setIsProcessingFile] = useState(false)

  const fileInputRef = useRef<HTMLInputElement>(null)

  const defaultValues = useMemo<TransactionFormValues>(() => {
    if (editingTransaction) {
      const normalizedType: FormTransactionType =
        editingTransaction.type === 'income' ? 'income' : 'expense'
      return {
        type: normalizedType,
        title: editingTransaction.title,
        amount: editingTransaction.amount,
        categoryId:
          editingTransaction.type === 'transfer'
            ? (categories.find((c) => c.type === normalizedType)?.id ?? '')
            : editingTransaction.categoryId,
        paymentMethod: editingTransaction.paymentMethod,
        date: toDateInputValue(editingTransaction.date),
        notes: editingTransaction.notes ?? '',
        isRecurring: editingTransaction.isRecurring,
        recurringInterval: editingTransaction.recurringInterval ?? 'monthly',
      }
    }

    const initialCategory =
      categories.find((c) => c.type === defaultType)?.id ?? ''

    return {
      type: defaultType,
      title: '',
      amount: Number.NaN,
      categoryId: initialCategory,
      paymentMethod: 'qris',
      date: toDateInputValue(),
      notes: '',
      isRecurring: false,
      recurringInterval: 'monthly',
    }
  }, [editingTransaction, defaultType, categories])

  const {
    register,
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TransactionFormValues>({
    resolver: zodResolver(transactionFormSchema),
    defaultValues,
  })

  useEffect(() => {
    if (open) {
      reset(defaultValues)
    }
  }, [open, reset, defaultValues])

  const initialAttachmentsKey = editingTransaction?.id ?? '__new__'
  const [syncedKey, setSyncedKey] = useState<string>('')
  if (open && syncedKey !== initialAttachmentsKey) {
    setSyncedKey(initialAttachmentsKey)
    setAttachments(editingTransaction?.attachments ?? [])
  }

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setSubmitError(null)
      setSyncedKey('')
    }
    onOpenChange(nextOpen)
  }

  const processFiles = async (fileList: FileList | File[]) => {
    const incoming = Array.from(fileList)
    if (incoming.length === 0) return

    const remainingSlots = MAX_ATTACHMENTS_PER_TX - attachments.length
    if (remainingSlots <= 0) {
      setSubmitError(`Maksimal ${MAX_ATTACHMENTS_PER_TX} file bukti per transaksi.`)
      return
    }

    setSubmitError(null)
    setIsProcessingFile(true)
    try {
      const sliced = incoming.slice(0, remainingSlots)
      const converted = await Promise.all(sliced.map((f) => fileToAttachment(f)))
      setAttachments((prev) => [...prev, ...converted])
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Gagal memproses file lampiran.')
    } finally {
      setIsProcessingFile(false)
    }
  }

  const handleFileInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      void processFiles(e.target.files)
    }
    e.target.value = ''
  }

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(false)
    if (e.dataTransfer.files) {
      void processFiles(e.dataTransfer.files)
    }
  }

  const removeAttachment = (attId: string) => {
    setAttachments((prev) => prev.filter((a) => a.id !== attId))
  }

  const selectedType = useWatch({ control, name: 'type' })
  const isRecurring = useWatch({ control, name: 'isRecurring' })

  const filteredCategories = useMemo(
    () => categories.filter((c) => c.type === selectedType),
    [categories, selectedType],
  )

  const handleTypeSwitch = (nextType: FormTransactionType) => {
    setValue('type', nextType, { shouldValidate: true })
    const matchingCat = categories.find((c) => c.type === nextType)
    if (matchingCat) setValue('categoryId', matchingCat.id)
  }

  const onSubmit = async (values: TransactionFormValues) => {
    setSubmitError(null)
    try {
      const isoDate = new Date(`${values.date}T12:00:00`).toISOString()
      const payload = {
        type: values.type,
        title: values.title,
        amount: values.amount,
        categoryId: values.categoryId,
        paymentMethod: values.paymentMethod,
        date: isoDate,
        notes: values.notes,
        isRecurring: values.isRecurring,
        recurringInterval: values.isRecurring ? values.recurringInterval : undefined,
        attachments,
      }

      if (editingTransaction) {
        await updateTransaction(editingTransaction.id, payload)
        toast.success('Transaksi diperbarui', {
          description: `${values.title} · ${formatIDR(values.amount)}`,
        })
      } else {
        await createTransaction(payload)
        onOpenChange(false)
        actionPopup.added(
          'Transaksi Berhasil Ditambahkan',
          `${values.title} · ${formatIDR(values.amount)}`,
        )
        return
      }
      onOpenChange(false)
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Gagal menyimpan transaksi.')
    }
  }

  return (
    <>
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="max-w-lg max-h-[90dvh] overflow-y-auto">
          <div>
            <DialogTitle>
              {editingTransaction ? 'Edit Transaksi' : 'Catat Transaksi Baru'}
            </DialogTitle>
            <DialogDescription className="mt-1">
              Total saldo dan progres anggaran bulanan akan diperbarui secara otomatis.
            </DialogDescription>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Segmented Type Selector */}
            <div className="grid grid-cols-2 gap-1 rounded-xl border border-border bg-muted/60 p-1">
              {TX_TYPES.map((typeKey) => (
                <button
                  key={typeKey}
                  type="button"
                  onClick={() => handleTypeSwitch(typeKey)}
                  className={cn(
                    'rounded-lg py-1.5 text-xs font-medium transition-all cursor-pointer',
                    selectedType === typeKey
                      ? 'bg-card text-primary shadow-xs font-semibold'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {TRANSACTION_TYPE_LABELS[typeKey]}
                </button>
              ))}
            </div>

            {/* Amount with Auto-Format + Quick Presets */}
            <div className="space-y-1.5">
              <Label htmlFor="tx-amount">Nominal</Label>
              <Controller
                control={control}
                name="amount"
                render={({ field }) => (
                  <CurrencyInput
                    id="tx-amount"
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    placeholder="50.000"
                    presets={DEFAULT_TX_PRESETS}
                  />
                )}
              />
              {errors.amount && (
                <p className="text-[11px] text-negative">{errors.amount.message}</p>
              )}
            </div>

            {/* Title */}
            <div className="space-y-1.5">
              <Label htmlFor="tx-title">Judul</Label>
              <Input
                id="tx-title"
                placeholder={
                  selectedType === 'income'
                    ? 'Mis. Gaji atau proyek freelance'
                    : 'Mis. Makan siang & kopi'
                }
                {...register('title')}
              />
              {errors.title && (
                <p className="text-[11px] text-negative">{errors.title.message}</p>
              )}
            </div>

            {/* Category & Payment Method */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="tx-category">Kategori</Label>
                  <button
                    type="button"
                    onClick={() => setCatManagerOpen(true)}
                    className="text-[11px] font-medium text-primary hover:underline cursor-pointer"
                  >
                    + Kelola
                  </button>
                </div>
                <Select id="tx-category" {...register('categoryId')}>
                  <option value="">Pilih kategori...</option>
                  {filteredCategories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </Select>
                {errors.categoryId && (
                  <p className="text-[11px] text-negative">
                    {errors.categoryId.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="tx-method">Metode Pembayaran</Label>
                <Select id="tx-method" {...register('paymentMethod')}>
                  {(Object.keys(PAYMENT_METHOD_LABELS) as PaymentMethod[]).map((method) => (
                    <option key={method} value={method}>
                      {PAYMENT_METHOD_LABELS[method]}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            {/* Date */}
            <div className="space-y-1.5">
              <Label htmlFor="tx-date">Tanggal</Label>
              <Input id="tx-date" type="date" {...register('date')} />
              {errors.date && (
                <p className="text-[11px] text-negative">{errors.date.message}</p>
              )}
            </div>

            {/* Recurring Option */}
            <div className="rounded-xl border border-border bg-muted/30 p-3 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-foreground">Transaksi Berulang</p>
                  <p className="text-[11px] text-muted-foreground">
                    Tandai tagihan, langganan, atau gaji rutin agar mudah dicatat ulang.
                  </p>
                </div>
                <Controller
                  control={control}
                  name="isRecurring"
                  render={({ field }) => (
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  )}
                />
              </div>

              {isRecurring && (
                <div className="space-y-1.5 pt-1 border-t border-border">
                  <Label htmlFor="tx-interval">Frekuensi</Label>
                  <Select id="tx-interval" {...register('recurringInterval')}>
                    {(Object.keys(RECURRING_INTERVAL_LABELS) as RecurringInterval[]).map(
                      (interval) => (
                        <option key={interval} value={interval}>
                          {RECURRING_INTERVAL_LABELS[interval]}
                        </option>
                      ),
                    )}
                  </Select>
                </div>
              )}
            </div>

            {/* Notes */}
            <div className="space-y-1.5">
              <Label htmlFor="tx-notes">Catatan (Opsional)</Label>
              <Textarea
                id="tx-notes"
                placeholder="Tambahkan keterangan atau nomor referensi..."
                {...register('notes')}
              />
            </div>

            {/* Receipt / Proof Attachments (Photo, PDF, or Any File) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="inline-flex items-center gap-1.5">
                  <Paperclip className="size-3.5 text-primary" />
                  <span>Bukti Transaksi (Foto / PDF / File)</span>
                </Label>
                <span className="text-[11px] text-muted-foreground num-tabular">
                  {attachments.length}/{MAX_ATTACHMENTS_PER_TX} file
                </span>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                multiple
                onChange={handleFileInputChange}
                className="hidden"
              />

              <div
                onDragOver={(e) => {
                  e.preventDefault()
                  setIsDragging(true)
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={cn(
                  'rounded-xl border border-dashed p-3.5 text-center transition-colors',
                  isDragging
                    ? 'border-primary bg-accent/60'
                    : 'border-border bg-muted/25 hover:border-primary/40',
                )}
              >
                <p className="text-xs text-muted-foreground">
                  {isProcessingFile
                    ? 'Memproses lampiran...'
                    : 'Tarik & lepas atau pilih foto struk, PDF, maupun file bukti (maks. 5 MB)'}
                </p>
                <div className="mt-2.5 flex items-center justify-center">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isProcessingFile || attachments.length >= MAX_ATTACHMENTS_PER_TX}
                    onClick={() => fileInputRef.current?.click()}
                    className="h-8 gap-1.5 text-xs"
                  >
                    <Upload className="size-3.5 text-primary" />
                    <span>Pilih Foto / File Bukti</span>
                  </Button>
                </div>
              </div>

              {attachments.length > 0 && (
                <div className="grid grid-cols-2 gap-2">
                  {attachments.map((att) => (
                    <div
                      key={att.id}
                      className="flex items-center gap-2 rounded-xl border border-border bg-card p-2"
                    >
                      {isImageAttachment(att) ? (
                        <img
                          src={att.dataUrl}
                          alt={att.name}
                          className="size-10 shrink-0 rounded-lg object-cover border border-border"
                        />
                      ) : (
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-indigo-500/12 text-indigo-600 dark:text-indigo-400">
                          <FileText className="size-4" />
                        </span>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[11px] font-medium text-foreground">
                          {att.name}
                        </p>
                        <p className="text-[10px] text-muted-foreground num-tabular">
                          {formatFileSize(att.size)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeAttachment(att.id)}
                        aria-label={`Hapus ${att.name}`}
                        className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-negative cursor-pointer"
                      >
                        <X className="size-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {submitError && (
              <div className="rounded-md border border-destructive/30 bg-negative-muted px-3 py-2 text-xs text-negative">
                {submitError}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Batal
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting
                  ? 'Menyimpan...'
                  : editingTransaction
                    ? 'Simpan Perubahan'
                    : 'Simpan Transaksi'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <CategoryManagerDialog
        open={catManagerOpen}
        onOpenChange={setCatManagerOpen}
        initialType={selectedType === 'income' ? 'income' : 'expense'}
      />
    </>
  )
}
