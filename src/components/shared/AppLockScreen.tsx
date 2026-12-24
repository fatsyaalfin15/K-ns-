import { Delete, Lock } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { cn } from '@/lib/utils'
import { useSecurityStore } from '@/store/security.store'

const KEYPAD_DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9']

export function AppLockScreen() {
  const pinEnabled = useSecurityStore((s) => s.pinEnabled)
  const isLocked = useSecurityStore((s) => s.isLocked)
  const pinLength = useSecurityStore((s) => s.pinLength)
  const verifyPin = useSecurityStore((s) => s.verifyPin)

  const [entered, setEntered] = useState('')
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [checking, setChecking] = useState(false)

  const submitPin = useCallback(
    async (pinValue: string) => {
      setChecking(true)
      const ok = await verifyPin(pinValue)
      setChecking(false)
      if (ok) {
        setEntered('')
        setErrorMsg(null)
      } else {
        setErrorMsg('PIN salah, silakan coba lagi.')
        setEntered('')
      }
    },
    [verifyPin],
  )

  const appendDigit = useCallback(
    (digit: string) => {
      if (checking) return
      setErrorMsg(null)
      setEntered((prev) => {
        if (prev.length >= pinLength) return prev
        const next = prev + digit
        if (next.length === pinLength) {
          void submitPin(next)
        }
        return next
      })
    },
    [checking, pinLength, submitPin],
  )

  const backspace = useCallback(() => {
    setErrorMsg(null)
    setEntered((prev) => prev.slice(0, -1))
  }, [])

  useEffect(() => {
    if (!pinEnabled || !isLocked) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) {
        e.preventDefault()
        appendDigit(e.key)
      } else if (e.key === 'Backspace') {
        e.preventDefault()
        backspace()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [pinEnabled, isLocked, appendDigit, backspace])

  if (!pinEnabled || !isLocked) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background/98 p-4 backdrop-blur-md">
      <div className="w-full max-w-xs rounded-2xl border border-border bg-card p-6 text-center shadow-2xl">
        <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
          <Lock className="size-5" />
        </div>

        <h1 className="mt-4 text-base font-bold tracking-tight text-foreground">
          Karsa Terkunci
        </h1>
        <p className="mt-1 text-xs text-muted-foreground">
          Masukkan {pinLength} digit PIN keamanan lokal Anda
        </p>

        {/* PIN Dots */}
        <div className="mt-6 flex items-center justify-center gap-3">
          {Array.from({ length: pinLength }).map((_, idx) => {
            const filled = idx < entered.length
            return (
              <span
                key={idx}
                className={cn(
                  'size-3.5 rounded-full border-2 transition-all duration-150',
                  filled
                    ? 'scale-110 border-primary bg-primary'
                    : 'border-input bg-transparent',
                )}
              />
            )
          })}
        </div>

        <div className="mt-3 h-4">
          {errorMsg && (
            <p className="text-[11px] font-medium text-negative">{errorMsg}</p>
          )}
        </div>

        {/* Numeric Keypad */}
        <div className="mt-4 grid grid-cols-3 gap-2.5">
          {KEYPAD_DIGITS.map((digit) => (
            <button
              key={digit}
              type="button"
              disabled={checking}
              onClick={() => appendDigit(digit)}
              className="flex h-12 items-center justify-center rounded-xl border border-border bg-muted/40 text-base font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-accent hover:text-primary active:scale-95 cursor-pointer num-tabular"
            >
              {digit}
            </button>
          ))}

          <button
            type="button"
            disabled={checking || entered.length === 0}
            onClick={() => {
              setEntered('')
              setErrorMsg(null)
            }}
            className="flex h-12 items-center justify-center rounded-xl text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-40 cursor-pointer"
          >
            Hapus
          </button>

          <button
            type="button"
            disabled={checking}
            onClick={() => appendDigit('0')}
            className="flex h-12 items-center justify-center rounded-xl border border-border bg-muted/40 text-base font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-accent hover:text-primary active:scale-95 cursor-pointer num-tabular"
          >
            0
          </button>

          <button
            type="button"
            disabled={checking || entered.length === 0}
            onClick={backspace}
            aria-label="Hapus satu digit"
            className="flex h-12 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-40 cursor-pointer"
          >
            <Delete className="size-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
