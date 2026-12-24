import { RotateCcw } from 'lucide-react'
import type * as React from 'react'
import { cn } from '@/lib/utils'
import type { QuickPreset } from './currency-presets'

const thousandFormatter = new Intl.NumberFormat('id-ID', {
  maximumFractionDigits: 0,
})

function formatDisplay(value: number | undefined, allowNegative: boolean): string {
  if (value === undefined || Number.isNaN(value)) return ''
  const absFormatted = thousandFormatter.format(Math.abs(Math.trunc(value)))
  if (allowNegative && value < 0) return `-${absFormatted}`
  return absFormatted
}

interface CurrencyInputProps {
  id?: string
  value: number | undefined
  onChange: (value: number) => void
  onBlur?: () => void
  placeholder?: string
  allowNegative?: boolean
  presets?: QuickPreset[]
  disabled?: boolean
  className?: string
}

export function CurrencyInput({
  id,
  value,
  onChange,
  onBlur,
  placeholder = '0',
  allowNegative = false,
  presets,
  disabled = false,
  className,
}: CurrencyInputProps) {
  const displayValue = formatDisplay(value, allowNegative)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value
    const isNeg = allowNegative && raw.trim().startsWith('-')
    const digitsOnly = raw.replace(/[^\d]/g, '')
    if (!digitsOnly) {
      onChange(Number.NaN)
      return
    }
    const parsed = Number(digitsOnly)
    onChange(isNeg ? -parsed : parsed)
  }

  const handleAddPreset = (delta: number) => {
    const current = Number.isFinite(value) ? (value as number) : 0
    onChange(current + delta)
  }

  const hasValue = Number.isFinite(value) && (value as number) !== 0

  return (
    <div className="space-y-1.5">
      <div className="relative flex items-center">
        <span className="pointer-events-none absolute left-3 text-xs font-semibold text-muted-foreground">
          Rp
        </span>
        <input
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          disabled={disabled}
          value={displayValue}
          onChange={handleInputChange}
          onBlur={onBlur}
          placeholder={placeholder}
          className={cn(
            'flex h-9 w-full rounded-md border border-input bg-background pl-9 pr-3 py-1.5 text-sm font-medium text-foreground shadow-2xs transition-colors placeholder:font-normal placeholder:text-muted-foreground/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:border-primary disabled:cursor-not-allowed disabled:opacity-50 num-tabular',
            className,
          )}
        />
      </div>

      {presets && presets.length > 0 && !disabled && (
        <div className="flex flex-wrap items-center gap-1.5">
          {presets.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => handleAddPreset(preset.value)}
              className="rounded-md border border-border bg-muted/60 px-2 py-0.5 text-[11px] font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-accent hover:text-primary cursor-pointer num-tabular"
            >
              {preset.label}
            </button>
          ))}
          {hasValue && (
            <button
              type="button"
              onClick={() => onChange(Number.NaN)}
              title="Kosongkan nominal"
              className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
            >
              <RotateCcw className="size-2.5" />
            </button>
          )}
        </div>
      )}
    </div>
  )
}
