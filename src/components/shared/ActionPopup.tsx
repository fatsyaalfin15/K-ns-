import { Check, CheckCircle2, RotateCcw, Sparkles, Trash2, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useActionPopupStore } from '@/store/action-popup.store'

export function ActionPopup() {
  const popup = useActionPopupStore((s) => s.popup)
  const close = useActionPopupStore((s) => s.close)
  const [isRunningAction, setIsRunningAction] = useState(false)
  const cardRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!popup) return

    const previousFocus = document.activeElement as HTMLElement | null
    cardRef.current?.querySelector<HTMLButtonElement>('[data-popup-primary]')?.focus()

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        close()
        return
      }
      if (e.key === 'Tab' && cardRef.current) {
        const focusables = cardRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
        )
        if (focusables.length === 0) return
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      previousFocus?.focus?.()
    }
  }, [popup, close])

  if (!popup) return null

  const isAdded = popup.variant === 'added'

  const handleActionClick = async () => {
    if (!popup.action || isRunningAction) return
    setIsRunningAction(true)
    try {
      await popup.action.onClick()
    } finally {
      setIsRunningAction(false)
      close()
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="karsa-action-popup-title"
      aria-live="assertive"
      onClick={close}
      className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-[2px] animate-in fade-in-0 duration-150"
    >
      <div
        ref={cardRef}
        key={popup.id}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-sm overflow-hidden rounded-2xl border border-border bg-card shadow-2xl animate-in zoom-in-95 fade-in-0 duration-200"
      >
        {/* Top colorful gradient strip */}
        <div
          aria-hidden="true"
          className={cn(
            'h-1.5 w-full bg-gradient-to-r',
            isAdded
              ? 'from-emerald-500 via-teal-500 to-indigo-500'
              : 'from-rose-500 via-orange-500 to-amber-500',
          )}
        />

        {/* Close X button */}
        <button
          type="button"
          onClick={close}
          aria-label="Tutup popup"
          className="absolute right-3 top-4 rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
        >
          <X className="size-4" />
        </button>

        <div className="px-6 pb-5 pt-6 text-center">
          {/* Animated status emblem */}
          <div
            aria-hidden="true"
            className="relative mx-auto mb-4 flex size-16 items-center justify-center"
          >
            <span
              className={cn(
                'absolute inset-0 rounded-full opacity-25 blur-md',
                isAdded ? 'bg-emerald-500' : 'bg-rose-500',
              )}
            />
            <div
              className={cn(
                'relative flex size-15 items-center justify-center rounded-2xl ring-4',
                isAdded
                  ? 'bg-emerald-500/15 text-emerald-600 ring-emerald-500/10 dark:text-emerald-400'
                  : 'bg-rose-500/15 text-rose-600 ring-rose-500/10 dark:text-rose-400',
              )}
            >
              {isAdded ? (
                <>
                  <CheckCircle2 className="size-8 stroke-[2.2]" />
                  <Sparkles className="absolute -right-1.5 -top-1.5 size-4 text-amber-500" />
                </>
              ) : (
                <>
                  <Trash2 className="size-7 stroke-[2.1]" />
                  <span className="absolute -bottom-1 -right-1 flex size-5 items-center justify-center rounded-full bg-emerald-500 text-white shadow-xs ring-2 ring-card">
                    <Check className="size-3 stroke-[3]" />
                  </span>
                </>
              )}
            </div>
          </div>

          <h3
            id="karsa-action-popup-title"
            className="text-base font-bold tracking-tight text-foreground"
          >
            {popup.title}
          </h3>

          {popup.description && (
            <div className="mt-2.5 rounded-xl border border-border/80 bg-muted/40 px-3.5 py-2 text-xs font-medium text-muted-foreground">
              {popup.description}
            </div>
          )}

          {/* Action Buttons */}
          <div className="mt-5 flex items-center justify-center gap-2">
            {popup.action && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isRunningAction}
                onClick={() => void handleActionClick()}
                className="flex-1 gap-1.5 rounded-xl"
              >
                <RotateCcw className="size-3.5" />
                <span>{popup.action.label}</span>
              </Button>
            )}
            <Button
              data-popup-primary
              type="button"
              size="sm"
              onClick={close}
              className={cn(
                'rounded-xl font-semibold',
                popup.action ? 'flex-1' : 'w-full',
                isAdded
                  ? 'bg-emerald-600 text-white hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500'
                  : '',
              )}
            >
              Oke
            </Button>
          </div>
        </div>

        {/* Auto-close subtle progress indicator */}
        <div aria-hidden="true" className="h-1 w-full bg-muted/60 overflow-hidden">
          <div
            className={cn(
              'h-full origin-left',
              isAdded ? 'bg-emerald-500/70' : 'bg-rose-500/70',
            )}
            style={{
              animation: `karsa-popup-countdown ${popup.durationMs}ms linear forwards`,
            }}
          />
        </div>
      </div>
    </div>
  )
}
