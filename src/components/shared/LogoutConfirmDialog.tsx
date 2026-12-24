import { LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import { useAuthStore } from '@/store/auth.store'
import { useAuthTransitionStore } from '@/store/auth-transition.store'

interface LogoutConfirmDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function LogoutConfirmDialog({
  open,
  onOpenChange,
}: LogoutConfirmDialogProps) {
  const logout = useAuthStore((s) => s.logout)
  const playLogoutTransition = useAuthTransitionStore((s) => s.playLogoutTransition)
  const navigate = useNavigate()

  const handleConfirmLogout = () => {
    onOpenChange(false)
    playLogoutTransition(() => {
      logout()
      navigate('/login', { replace: true })
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm text-center p-6">
        <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-rose-500/12 text-rose-600 dark:bg-rose-400/15 dark:text-rose-400">
          <LogOut className="size-5" />
        </div>

        <div className="space-y-1.5">
          <DialogTitle className="text-base font-bold text-foreground">
            Yakin ingin keluar?
          </DialogTitle>
          <DialogDescription className="text-xs leading-relaxed">
            Sesi Anda akan diakhiri dan Anda perlu masuk kembali dengan email &amp; kata sandi. Seluruh data lokal tetap tersimpan aman di perangkat ini.
          </DialogDescription>
        </div>

        <div className="mt-2 grid grid-cols-2 gap-2.5">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Batal
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleConfirmLogout}
          >
            Ya, Keluar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
