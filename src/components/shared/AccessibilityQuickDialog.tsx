import { Accessibility } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { useAccessibilityStore } from '@/store/accessibility.store'
import { AccessibilityControls } from './AccessibilityControls'

interface AccessibilityQuickDialogProps {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  hideTrigger?: boolean
}

export function AccessibilityQuickDialog({
  open: controlledOpen,
  onOpenChange,
  hideTrigger = false,
}: AccessibilityQuickDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false)
  const isControlled = controlledOpen !== undefined
  const open = isControlled ? controlledOpen : internalOpen
  const setOpen = (next: boolean) => {
    if (!isControlled) setInternalOpen(next)
    onOpenChange?.(next)
  }

  const hasActiveA11y = useAccessibilityStore(
    (s) =>
      s.fontScale !== 'normal' ||
      s.highContrast ||
      s.reducedMotion === 'reduce' ||
      s.largeTouchTargets ||
      s.extendedReadTime,
  )

  return (
    <>
      {!hideTrigger && (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant={hasActiveA11y ? 'secondary' : 'ghost'}
              size="icon"
              onClick={() => setOpen(true)}
              aria-label="Buka pengaturan aksesibilitas"
              className="relative"
            >
              <Accessibility className="size-4" />
              {hasActiveA11y && (
                <span
                  aria-hidden="true"
                  className="absolute right-1.5 top-1.5 size-2 rounded-full bg-primary"
                />
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom">Aksesibilitas (Ramah Disabilitas)</TooltipContent>
        </Tooltip>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md max-h-[90dvh] overflow-y-auto">
          <div>
            <DialogTitle className="flex items-center gap-2">
              <Accessibility className="size-4.5 text-primary" />
              <span>Pengaturan Aksesibilitas</span>
            </DialogTitle>
            <DialogDescription className="mt-1">
              Sesuaikan ukuran teks, kontras, animasi, dan kenyamanan sentuhan sesuai kebutuhan Anda.
            </DialogDescription>
          </div>

          <AccessibilityControls />
        </DialogContent>
      </Dialog>
    </>
  )
}
