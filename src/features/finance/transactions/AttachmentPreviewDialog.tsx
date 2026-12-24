import { Download, FileText, Paperclip } from 'lucide-react'
import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import type { TransactionAttachment } from '@/domain/models'
import {
  downloadAttachment,
  formatFileSize,
  isImageAttachment,
  isPdfAttachment,
} from '@/lib/attachment-utils'
import { cn } from '@/lib/utils'

interface AttachmentPreviewDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  transactionTitle: string
  attachments: TransactionAttachment[]
}

export function AttachmentPreviewDialog({
  open,
  onOpenChange,
  transactionTitle,
  attachments,
}: AttachmentPreviewDialogProps) {
  const [selectedIndex, setSelectedIndex] = useState(0)

  const safeIndex =
    selectedIndex < attachments.length ? selectedIndex : 0
  const active = attachments[safeIndex]

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) setSelectedIndex(0)
    onOpenChange(nextOpen)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90dvh] overflow-y-auto">
        <div className="pr-8">
          <DialogTitle className="flex items-center gap-2">
            <Paperclip className="size-4 text-primary" />
            <span className="truncate">Bukti Transaksi</span>
          </DialogTitle>
          <DialogDescription className="mt-1 truncate">
            {transactionTitle} · {attachments.length} lampiran tersimpan lokal
          </DialogDescription>
        </div>

        {active && (
          <div className="space-y-4">
            {/* Main Preview Canvas */}
            <div className="flex min-h-[260px] max-h-[55dvh] items-center justify-center overflow-hidden rounded-xl border border-border bg-muted/40 p-2">
              {isImageAttachment(active) ? (
                <img
                  src={active.dataUrl}
                  alt={active.name}
                  className="max-h-[52dvh] w-auto rounded-lg object-contain"
                />
              ) : isPdfAttachment(active) ? (
                <iframe
                  src={active.dataUrl}
                  title={active.name}
                  className="h-[50dvh] w-full rounded-lg border-0 bg-white"
                />
              ) : (
                <div className="flex flex-col items-center justify-center gap-3 py-10 text-center">
                  <span className="flex size-14 items-center justify-center rounded-2xl bg-indigo-500/12 text-indigo-600 dark:text-indigo-400">
                    <FileText className="size-7" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {active.name}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {active.mimeType} · {formatFileSize(active.size)}
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => downloadAttachment(active)}
                  >
                    <Download className="size-3.5" />
                    <span>Unduh File</span>
                  </Button>
                </div>
              )}
            </div>

            {/* Active File Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-muted/25 px-3.5 py-2.5 text-xs">
              <div className="min-w-0 flex items-center gap-2">
                <span className="truncate font-medium text-foreground">
                  {active.name}
                </span>
                <Badge variant="secondary" className="shrink-0 num-tabular">
                  {formatFileSize(active.size)}
                </Badge>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => downloadAttachment(active)}
                className="h-7 text-xs"
              >
                <Download className="size-3" />
                <span>Unduh Bukti</span>
              </Button>
            </div>

            {/* Thumbnails Strip (when multiple files) */}
            {attachments.length > 1 && (
              <div className="flex flex-wrap items-center gap-2">
                {attachments.map((att, idx) => (
                  <button
                    key={att.id}
                    type="button"
                    onClick={() => setSelectedIndex(idx)}
                    className={cn(
                      'flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs transition-all cursor-pointer',
                      idx === safeIndex
                        ? 'border-primary bg-accent text-primary font-semibold'
                        : 'border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground',
                    )}
                  >
                    {isImageAttachment(att) ? (
                      <img
                        src={att.dataUrl}
                        alt=""
                        className="size-6 rounded object-cover"
                      />
                    ) : (
                      <FileText className="size-4 shrink-0" />
                    )}
                    <span className="max-w-[120px] truncate">{att.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
