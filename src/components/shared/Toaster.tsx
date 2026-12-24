import { AlertCircle, CheckCircle2, Info, RotateCcw, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { type ToastVariant, useToastStore } from '@/store/toast.store'

const VARIANT_META: Record<
  ToastVariant,
  { icon: typeof CheckCircle2; iconClass: string; borderClass: string }
> = {
  success: {
    icon: CheckCircle2,
    iconClass: 'text-emerald-600 dark:text-emerald-400',
    borderClass: 'border-emerald-500/25',
  },
  error: {
    icon: AlertCircle,
    iconClass: 'text-rose-600 dark:text-rose-400',
    borderClass: 'border-rose-500/30',
  },
  info: {
    icon: Info,
    iconClass: 'text-indigo-600 dark:text-indigo-400',
    borderClass: 'border-indigo-500/25',
  },
}

export function Toaster() {
  const toasts = useToastStore((s) => s.toasts)
  const dismiss = useToastStore((s) => s.dismiss)

  if (toasts.length === 0) return null

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-20 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 flex-col gap-2 lg:bottom-5 lg:left-auto lg:right-5 lg:translate-x-0"
    >
      {toasts.map((item) => {
        const meta = VARIANT_META[item.variant]
        const Icon = meta.icon

        return (
          <div
            key={item.id}
            role="status"
            className={cn(
              'pointer-events-auto flex items-center gap-3 rounded-xl border bg-popover px-3.5 py-3 text-popover-foreground shadow-lg animate-in fade-in-0 slide-in-from-bottom-2 duration-150',
              meta.borderClass,
            )}
          >
            <Icon className={cn('size-4 shrink-0', meta.iconClass)} />

            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-foreground">{item.title}</p>
              {item.description && (
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  {item.description}
                </p>
              )}
            </div>

            {item.action && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="h-7 gap-1 px-2.5 text-[11px]"
                onClick={() => {
                  void item.action?.onClick()
                  dismiss(item.id)
                }}
              >
                <RotateCcw className="size-3" />
                <span>{item.action.label}</span>
              </Button>
            )}

            <button
              type="button"
              onClick={() => dismiss(item.id)}
              aria-label="Tutup notifikasi"
              className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
            >
              <X className="size-3.5" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
