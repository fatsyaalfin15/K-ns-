import { Contrast, Hand, PauseCircle, RotateCcw, Timer, Type } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { cn } from '@/lib/utils'
import {
  type FontScale,
  useAccessibilityStore,
} from '@/store/accessibility.store'
import { toast } from '@/store/toast.store'

const FONT_OPTIONS: { value: FontScale; label: string; sample: string }[] = [
  { value: 'normal', label: 'Normal', sample: 'Aa' },
  { value: 'large', label: 'Besar', sample: 'Aa+' },
  { value: 'xlarge', label: 'Sangat Besar', sample: 'Aa++' },
]

export function AccessibilityControls() {
  const fontScale = useAccessibilityStore((s) => s.fontScale)
  const highContrast = useAccessibilityStore((s) => s.highContrast)
  const reducedMotion = useAccessibilityStore((s) => s.reducedMotion)
  const largeTouchTargets = useAccessibilityStore((s) => s.largeTouchTargets)
  const extendedReadTime = useAccessibilityStore((s) => s.extendedReadTime)

  const setFontScale = useAccessibilityStore((s) => s.setFontScale)
  const setHighContrast = useAccessibilityStore((s) => s.setHighContrast)
  const setReducedMotion = useAccessibilityStore((s) => s.setReducedMotion)
  const setLargeTouchTargets = useAccessibilityStore((s) => s.setLargeTouchTargets)
  const setExtendedReadTime = useAccessibilityStore((s) => s.setExtendedReadTime)
  const resetDefaults = useAccessibilityStore((s) => s.resetDefaults)

  const hasCustom =
    fontScale !== 'normal' ||
    highContrast ||
    reducedMotion === 'reduce' ||
    largeTouchTargets ||
    extendedReadTime

  return (
    <div className="space-y-4">
      {/* 1. Text Size Scaling */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
          <Type className="size-3.5 text-primary" aria-hidden="true" />
          <span>Ukuran Teks (Low Vision)</span>
        </div>
        <div
          role="radiogroup"
          aria-label="Pilih ukuran teks"
          className="grid grid-cols-3 gap-2"
        >
          {FONT_OPTIONS.map((opt) => {
            const active = fontScale === opt.value
            return (
              <button
                key={opt.value}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setFontScale(opt.value)}
                className={cn(
                  'flex flex-col items-center justify-center gap-1 rounded-xl border px-2.5 py-2.5 text-xs font-medium transition-colors cursor-pointer',
                  active
                    ? 'border-primary bg-primary/10 text-foreground ring-1 ring-primary'
                    : 'border-border bg-card text-muted-foreground hover:bg-muted/50 hover:text-foreground',
                )}
              >
                <span
                  className={cn(
                    'font-bold leading-none',
                    opt.value === 'normal'
                      ? 'text-sm'
                      : opt.value === 'large'
                        ? 'text-base'
                        : 'text-lg',
                  )}
                >
                  {opt.sample}
                </span>
                <span>{opt.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* 2. High Contrast */}
      <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/25 px-3.5 py-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <Contrast
            className="mt-0.5 size-4 shrink-0 text-indigo-600 dark:text-indigo-400"
            aria-hidden="true"
          />
          <div>
            <p className="text-xs font-semibold text-foreground">
              Mode Kontras Tinggi
            </p>
            <p className="text-[11px] text-muted-foreground">
              Pertegas warna teks, batas kartu, dan garis fokus untuk kemudahan membaca.
            </p>
          </div>
        </div>
        <Switch
          aria-label="Aktifkan mode kontras tinggi"
          checked={highContrast}
          onCheckedChange={setHighContrast}
        />
      </div>

      {/* 3. Reduced Motion */}
      <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/25 px-3.5 py-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <PauseCircle
            className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400"
            aria-hidden="true"
          />
          <div>
            <p className="text-xs font-semibold text-foreground">
              Kurangi Animasi &amp; Gerakan
            </p>
            <p className="text-[11px] text-muted-foreground">
              Hentikan animasi putaran &amp; transisi cepat bagi pengguna sensitif gerak.
            </p>
          </div>
        </div>
        <Switch
          aria-label="Aktifkan kurangi animasi"
          checked={reducedMotion === 'reduce'}
          onCheckedChange={(checked) =>
            setReducedMotion(checked ? 'reduce' : 'system')
          }
        />
      </div>

      {/* 4. Large Touch / Click Targets */}
      <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/25 px-3.5 py-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <Hand
            className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400"
            aria-hidden="true"
          />
          <div>
            <p className="text-xs font-semibold text-foreground">
              Perbesar Area Sentuh &amp; Klik (44px)
            </p>
            <p className="text-[11px] text-muted-foreground">
              Memperbesar tinggi minimum tombol &amp; input untuk kemudahan navigasi motorik.
            </p>
          </div>
        </div>
        <Switch
          aria-label="Perbesar area sentuh dan klik"
          checked={largeTouchTargets}
          onCheckedChange={setLargeTouchTargets}
        />
      </div>

      {/* 5. Extended Read Time */}
      <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/25 px-3.5 py-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <Timer
            className="mt-0.5 size-4 shrink-0 text-violet-600 dark:text-violet-400"
            aria-hidden="true"
          />
          <div>
            <p className="text-xs font-semibold text-foreground">
              Perpanjang Waktu Baca Notifikasi
            </p>
            <p className="text-[11px] text-muted-foreground">
              Popup berhasil &amp; tombol Urungkan tampil 2× lebih lama sebelum tertutup otomatis.
            </p>
          </div>
        </div>
        <Switch
          aria-label="Perpanjang waktu baca notifikasi"
          checked={extendedReadTime}
          onCheckedChange={setExtendedReadTime}
        />
      </div>

      {hasCustom && (
        <div className="flex justify-end pt-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              resetDefaults()
              toast.info('Pengaturan aksesibilitas dikembalikan ke standar')
            }}
          >
            <RotateCcw className="size-3.5" />
            <span>Reset Standar</span>
          </Button>
        </div>
      )}
    </div>
  )
}
