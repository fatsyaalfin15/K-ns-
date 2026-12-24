import { zodResolver } from '@hookform/resolvers/zod'
import {
  CheckCircle2,
  CircleHelp,
  Database,
  Download,
  FileJson,
  FileSpreadsheet,
  HardDrive,
  Lock,
  LogOut,
  Monitor,
  Moon,
  ShieldCheck,
  Smartphone,
  Sun,
  Trash2,
  Unlock,
  Upload,
  Wifi,
  WifiOff,
} from 'lucide-react'
import { type ChangeEvent, useEffect, useRef, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { AccessibilityControls } from '@/components/shared/AccessibilityControls'
import { LogoutConfirmDialog } from '@/components/shared/LogoutConfirmDialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import type { ThemeMode } from '@/domain/models'
import { toLocalDateKey } from '@/domain/utils/streak'
import { repositories } from '@/infrastructure/container'
import { cn } from '@/lib/utils'
import { useOnboardingStore } from '@/store/onboarding.store'
import { usePwaStore } from '@/store/pwa.store'
import { useSecurityStore } from '@/store/security.store'
import { useSettingsStore } from '@/store/settings.store'
import { actionPopup } from '@/store/action-popup.store'
import { toast } from '@/store/toast.store'
import { useUiStore } from '@/store/ui.store'

const profileFormSchema = z.object({
  name: z.string().trim().min(2, 'Nama minimal 2 karakter').max(80),
  email: z.string().trim().email('Format email tidak valid'),
  role: z.string().trim().min(2, 'Label ruang kerja minimal 2 karakter').max(60),
  startOfWeek: z.enum(['monday', 'sunday']),
  compactNumbers: z.boolean(),
})

type ProfileFormValues = z.infer<typeof profileFormSchema>

const THEME_OPTIONS: { value: ThemeMode; label: string; icon: typeof Sun }[] = [
  { value: 'light', label: 'Terang', icon: Sun },
  { value: 'dark', label: 'Gelap', icon: Moon },
  { value: 'system', label: 'Sistem', icon: Monitor },
]

function triggerFileDownload(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}

interface FeedbackMessage {
  type: 'success' | 'error'
  text: string
}

export function SettingsPage() {
  const theme = useUiStore((s) => s.theme)
  const setTheme = useUiStore((s) => s.setTheme)

  const settings = useSettingsStore((s) => s.settings)
  const stats = useSettingsStore((s) => s.stats)
  const loadSettings = useSettingsStore((s) => s.loadSettings)
  const saveProfile = useSettingsStore((s) => s.saveProfile)
  const exportJson = useSettingsStore((s) => s.exportJson)
  const importJson = useSettingsStore((s) => s.importJson)
  const exportCsv = useSettingsStore((s) => s.exportCsv)
  const importCsv = useSettingsStore((s) => s.importCsv)
  const clearAllData = useSettingsStore((s) => s.clearAllData)

  const isOnline = usePwaStore((s) => s.isOnline)
  const isInstalled = usePwaStore((s) => s.isInstalled)
  const isPersistentStorage = usePwaStore((s) => s.isPersistentStorage)
  const deferredPrompt = usePwaStore((s) => s.deferredPrompt)
  const promptInstall = usePwaStore((s) => s.promptInstall)

  const pinEnabled = useSecurityStore((s) => s.pinEnabled)
  const enablePin = useSecurityStore((s) => s.enablePin)
  const disablePin = useSecurityStore((s) => s.disablePin)
  const lockApp = useSecurityStore((s) => s.lockApp)
  const startTour = useOnboardingStore((s) => s.startTour)
  const navigate = useNavigate()
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false)

  const [newPin, setNewPin] = useState('')
  const [confirmPin, setConfirmPin] = useState('')
  const [disablePinInput, setDisablePinInput] = useState('')
  const [pinError, setPinError] = useState<string | null>(null)

  const [feedback, setFeedback] = useState<FeedbackMessage | null>(null)
  const [busyAction, setBusyAction] = useState<string | null>(null)
  const [confirmClear, setConfirmClear] = useState(false)

  const jsonInputRef = useRef<HTMLInputElement>(null)
  const csvInputRef = useRef<HTMLInputElement>(null)

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      name: settings?.profile.name ?? '',
      email: settings?.profile.email ?? '',
      role: settings?.profile.role ?? 'Personal Workspace',
      startOfWeek: settings?.preferences.startOfWeek ?? 'monday',
      compactNumbers: settings?.preferences.compactNumbers ?? false,
    },
  })

  useEffect(() => {
    void loadSettings()
  }, [loadSettings])

  useEffect(() => {
    if (settings) {
      reset({
        name: settings.profile.name,
        email: settings.profile.email,
        role: settings.profile.role,
        startOfWeek: settings.preferences.startOfWeek,
        compactNumbers: settings.preferences.compactNumbers,
      })
    }
  }, [settings, reset])

  const onSaveProfile = async (values: ProfileFormValues) => {
    setFeedback(null)
    try {
      await saveProfile({
        profile: {
          name: values.name,
          email: values.email,
          role: values.role,
        },
        preferences: {
          theme,
          startOfWeek: values.startOfWeek,
          compactNumbers: values.compactNumbers,
        },
      })
      setFeedback({ type: 'success', text: 'Profil dan preferensi berhasil disimpan.' })
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menyimpan profil.',
      })
    }
  }

  const handleExportJson = async () => {
    setBusyAction('export-json')
    setFeedback(null)
    try {
      const json = await exportJson()
      triggerFileDownload(
        json,
        `karsa-backup-${toLocalDateKey()}.json`,
        'application/json;charset=utf-8',
      )
      setFeedback({
        type: 'success',
        text: 'Backup lengkap JSON berhasil diunduh.',
      })
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal mengekspor JSON.',
      })
    } finally {
      setBusyAction(null)
    }
  }

  const handleImportJsonFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    setBusyAction('import-json')
    setFeedback(null)
    try {
      const text = await file.text()
      const res = await importJson(text)
      setFeedback({
        type: 'success',
        text: `Impor JSON berhasil: ${res.accounts} akun, ${res.transactions} transaksi, ${res.tasks} tugas, dan ${res.habits} kebiasaan dipulihkan.`,
      })
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal mengimpor file JSON.',
      })
    } finally {
      setBusyAction(null)
    }
  }

  const handleExportCsv = async () => {
    setBusyAction('export-csv')
    setFeedback(null)
    try {
      const csv = await exportCsv()
      triggerFileDownload(
        csv,
        `karsa-transaksi-${toLocalDateKey()}.csv`,
        'text/csv;charset=utf-8',
      )
      setFeedback({
        type: 'success',
        text: 'Riwayat transaksi CSV berhasil diunduh.',
      })
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal mengekspor CSV.',
      })
    } finally {
      setBusyAction(null)
    }
  }

  const handleImportCsvFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    setBusyAction('import-csv')
    setFeedback(null)
    try {
      const text = await file.text()
      const res = await importCsv(text)
      setFeedback({
        type: 'success',
        text: `Impor CSV selesai: ${res.imported} transaksi ditambahkan${
          res.skipped > 0 ? `, ${res.skipped} baris dilewati` : ''
        }.`,
      })
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal mengimpor file CSV.',
      })
    } finally {
      setBusyAction(null)
    }
  }

  const handleClearAll = async () => {
    setBusyAction('clear')
    setFeedback(null)
    try {
      await clearAllData()
      setConfirmClear(false)
      actionPopup.deleted('Semua Data Berhasil Dihapus', {
        description:
          'Seluruh data transaksi, akun, anggaran, tugas, dan kebiasaan telah dibersihkan.',
      })
    } finally {
      setBusyAction(null)
    }
  }

  const statItems = [
    { label: 'Transaksi', value: stats?.transactions ?? 0 },
    { label: 'Tagihan', value: stats?.bills ?? 0 },
    { label: 'Pos Dana', value: stats?.allocations ?? 0 },
    { label: 'Wishlist', value: stats?.wishlist ?? 0 },
    { label: 'Anggaran', value: stats?.budgets ?? 0 },
    { label: 'Target Dana', value: stats?.financialGoals ?? 0 },
    { label: 'Utang/Piutang', value: stats?.debts ?? 0 },
    { label: 'Tugas', value: stats?.tasks ?? 0 },
    { label: 'Kebiasaan', value: stats?.habits ?? 0 },
    { label: 'Jurnal', value: stats?.journalEntries ?? 0 },
  ]

  const handleEnablePin = async (e: React.FormEvent) => {
    e.preventDefault()
    setPinError(null)
    if (!/^\d{4,6}$/.test(newPin)) {
      setPinError('PIN harus berupa 4 hingga 6 digit angka.')
      return
    }
    if (newPin !== confirmPin) {
      setPinError('Konfirmasi PIN tidak cocok.')
      return
    }
    await enablePin(newPin)
    setNewPin('')
    setConfirmPin('')
    toast.success('Kunci PIN lokal diaktifkan')
  }

  const handleDisablePin = async (e: React.FormEvent) => {
    e.preventDefault()
    setPinError(null)
    const ok = await disablePin(disablePinInput)
    if (!ok) {
      setPinError('PIN saat ini tidak sesuai.')
      return
    }
    setDisablePinInput('')
    toast.info('Kunci PIN lokal dinonaktifkan')
  }

  return (
    <div className="space-y-5 max-w-4xl">
      <div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-foreground sm:text-xl">
              Pengaturan
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground sm:text-[13px]">
              Kelola profil pengguna, tampilan, instalasi PWA offline, serta ekspor/impor data lokal.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              navigate('/')
              startTour()
            }}
          >
            <CircleHelp className="size-3.5 text-primary" />
            <span>Ulangi Panduan</span>
          </Button>
        </div>
      </div>

      {feedback && (
        <div
          className={cn(
            'flex items-center justify-between gap-3 rounded-lg border px-4 py-3 text-xs',
            feedback.type === 'success'
              ? 'border-positive/30 bg-positive-muted text-positive'
              : 'border-destructive/30 bg-negative-muted text-negative',
          )}
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="size-3.5 shrink-0" />
            <span>{feedback.text}</span>
          </span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="font-medium underline underline-offset-2 cursor-pointer"
          >
            Tutup
          </button>
        </div>
      )}

      {/* 1. Profile & Preferences */}
      <Card>
        <CardHeader>
          <CardTitle>Profil &amp; Preferensi</CardTitle>
          <CardDescription>
            Informasi identitas lokal dan pengaturan mata uang Rupiah (IDR)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSaveProfile)} className="space-y-4">
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="set-name">Nama Lengkap</Label>
                <Input id="set-name" {...register('name')} />
                {errors.name && (
                  <p className="text-[11px] text-negative">{errors.name.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="set-email">Email</Label>
                <Input id="set-email" type="email" {...register('email')} />
                {errors.email && (
                  <p className="text-[11px] text-negative">{errors.email.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="set-role">Label Ruang Kerja</Label>
                <Input id="set-role" {...register('role')} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="set-week">Awal Minggu</Label>
                <Select id="set-week" {...register('startOfWeek')}>
                  <option value="monday">Senin</option>
                  <option value="sunday">Minggu</option>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>Mata Uang Utama</Label>
                <div className="flex h-9 items-center justify-between rounded-md border border-border bg-muted/40 px-3 text-xs">
                  <span className="font-medium text-foreground">Rupiah Indonesia</span>
                  <Badge variant="secondary">IDR · Rp</Badge>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-lg border border-border bg-muted/25 px-3.5 py-2.5">
              <div>
                <p className="text-xs font-medium text-foreground">
                  Format Angka Ringkas
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Simpan preferensi tampilan ringkas (contoh: Rp18,5jt) untuk ringkasan tertentu.
                </p>
              </div>
              <Controller
                control={control}
                name="compactNumbers"
                render={({ field }) => (
                  <Switch checked={field.value} onCheckedChange={field.onChange} />
                )}
              />
            </div>

            <div className="flex items-center justify-between gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="text-negative hover:text-negative"
                onClick={() => setLogoutDialogOpen(true)}
              >
                <LogOut className="size-3.5" />
                <span>Keluar Akun</span>
              </Button>
              <Button type="submit" size="sm" disabled={isSubmitting || !isDirty}>
                {isSubmitting ? 'Menyimpan...' : 'Simpan Profil'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* 2. Theme */}
      <Card>
        <CardHeader>
          <CardTitle>Tampilan</CardTitle>
          <CardDescription>Pilih tema terang, gelap, atau mengikuti sistem</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-2.5">
            {THEME_OPTIONS.map((opt) => {
              const Icon = opt.icon
              const active = theme === opt.value
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setTheme(opt.value)}
                  className={cn(
                    'flex flex-col items-center justify-center gap-2 rounded-lg border px-3 py-3.5 text-xs font-medium transition-colors cursor-pointer',
                    active
                      ? 'border-foreground bg-accent text-foreground'
                      : 'border-border bg-card text-muted-foreground hover:bg-muted/40 hover:text-foreground',
                  )}
                >
                  <Icon className="size-4" />
                  <span>{opt.label}</span>
                </button>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* 2a. Accessibility (WCAG 2.1 AA) */}
      <Card>
        <CardHeader>
          <CardTitle>Aksesibilitas (Ramah Disabilitas)</CardTitle>
          <CardDescription>
            Pengaturan inklusif untuk kemudahan baca, kontras tinggi, pengurangan gerak, dan area sentuh mobile
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AccessibilityControls />
        </CardContent>
      </Card>

      {/* 2b. Local PIN App Lock */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <CardTitle>Keamanan &amp; Kunci PIN Lokal</CardTitle>
              <CardDescription>
                Lindungi akses data keuangan Anda dengan PIN 4–6 digit saat aplikasi dibuka
              </CardDescription>
            </div>
            <Badge variant={pinEnabled ? 'positive' : 'outline'} className="gap-1">
              {pinEnabled ? <Lock className="size-3" /> : <Unlock className="size-3" />}
              {pinEnabled ? 'Aktif' : 'Nonaktif'}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {!pinEnabled ? (
            <form
              onSubmit={(e) => void handleEnablePin(e)}
              className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:items-end"
            >
              <div className="space-y-1.5">
                <Label htmlFor="pin-new">PIN Baru (4–6 angka)</Label>
                <Input
                  id="pin-new"
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value.replace(/[^\d]/g, ''))}
                  placeholder="••••"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pin-confirm">Konfirmasi PIN</Label>
                <Input
                  id="pin-confirm"
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  value={confirmPin}
                  onChange={(e) => setConfirmPin(e.target.value.replace(/[^\d]/g, ''))}
                  placeholder="••••"
                />
              </div>
              <Button type="submit" size="sm" className="h-9">
                <Lock className="size-3.5" />
                <span>Aktifkan PIN</span>
              </Button>
            </form>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-muted/25 px-3.5 py-2.5 text-xs">
                <span className="text-muted-foreground">
                  Kunci PIN lokal aktif. Anda dapat mengunci aplikasi kapan saja dari ikon gembok di Topbar.
                </span>
                <Button type="button" variant="outline" size="sm" onClick={lockApp}>
                  <Lock className="size-3.5" />
                  <span>Kunci Sekarang</span>
                </Button>
              </div>

              <form
                onSubmit={(e) => void handleDisablePin(e)}
                className="flex flex-col gap-2.5 sm:flex-row sm:items-end"
              >
                <div className="space-y-1.5 flex-1 max-w-xs">
                  <Label htmlFor="pin-disable">Masukkan PIN untuk menonaktifkan</Label>
                  <Input
                    id="pin-disable"
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    value={disablePinInput}
                    onChange={(e) =>
                      setDisablePinInput(e.target.value.replace(/[^\d]/g, ''))
                    }
                    placeholder="PIN saat ini"
                  />
                </div>
                <Button type="submit" variant="outline" size="sm" className="h-9">
                  <Unlock className="size-3.5" />
                  <span>Nonaktifkan PIN</span>
                </Button>
              </form>
            </div>
          )}

          {pinError && (
            <p className="text-xs font-medium text-negative">{pinError}</p>
          )}
        </CardContent>
      </Card>

      {/* 3. PWA & Offline Capability */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <CardTitle>Progressive Web App (PWA) &amp; Mode Offline</CardTitle>
              <CardDescription>
                Install Karsa di desktop atau ponsel dan gunakan seluruh fitur utama tanpa koneksi internet
              </CardDescription>
            </div>
            <Badge variant={isOnline ? 'positive' : 'warning'} className="gap-1">
              {isOnline ? <Wifi className="size-3" /> : <WifiOff className="size-3" />}
              {isOnline ? 'Online' : 'Mode Offline'}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex items-center justify-between rounded-lg border border-border bg-muted/25 px-3.5 py-3 text-xs">
              <span className="flex items-center gap-2 text-muted-foreground">
                <Smartphone className="size-4" />
                <span>Status Instalasi</span>
              </span>
              <Badge variant={isInstalled ? 'positive' : 'outline'}>
                {isInstalled ? 'Terpasang (Standalone)' : 'Browser Web'}
              </Badge>
            </div>

            <div className="flex items-center justify-between rounded-lg border border-border bg-muted/25 px-3.5 py-3 text-xs">
              <span className="flex items-center gap-2 text-muted-foreground">
                <ShieldCheck className="size-4" />
                <span>Penyimpanan Persisten</span>
              </span>
              <Badge variant={isPersistentStorage ? 'positive' : 'outline'}>
                {isPersistentStorage === true
                  ? 'Aktif (Terlindungi)'
                  : isPersistentStorage === false
                    ? 'Standar Browser'
                    : 'Memeriksa...'}
              </Badge>
            </div>
          </div>

          <div className="flex flex-col gap-3 rounded-lg border border-border p-3.5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted-foreground leading-relaxed">
              {isInstalled
                ? 'Karsa sudah berjalan sebagai aplikasi terpasang dengan dukungan cache offline.'
                : deferredPrompt
                  ? 'Browser Anda mendukung instalasi langsung. Klik tombol di kanan untuk memasang Karsa.'
                  : 'Untuk memasang secara manual, buka menu browser lalu pilih "Install App" atau "Add to Home Screen".'}
            </p>

            {!isInstalled && deferredPrompt && (
              <Button
                type="button"
                size="sm"
                onClick={() => void promptInstall()}
                className="shrink-0"
              >
                <Download className="size-3.5" />
                <span>Install Aplikasi</span>
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* 4. Export & Import JSON / CSV */}
      <Card>
        <CardHeader>
          <CardTitle>Ekspor &amp; Impor Data</CardTitle>
          <CardDescription>
            Cadangkan seluruh data ke JSON atau ekspor/impor riwayat transaksi dalam format CSV
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Hidden file inputs */}
          <input
            ref={jsonInputRef}
            type="file"
            accept=".json,application/json"
            onChange={(e) => void handleImportJsonFile(e)}
            className="hidden"
          />
          <input
            ref={csvInputRef}
            type="file"
            accept=".csv,text/csv"
            onChange={(e) => void handleImportCsvFile(e)}
            className="hidden"
          />

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {/* JSON Full Backup */}
            <div className="flex flex-col justify-between rounded-lg border border-border p-4 space-y-3">
              <div className="flex items-start gap-2.5">
                <FileJson className="mt-0.5 size-4 shrink-0 text-foreground" />
                <div>
                  <p className="text-xs font-semibold text-foreground">
                    Backup Lengkap (JSON)
                  </p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
                    Mencakup seluruh akun, transaksi, anggaran, target, tugas, kebiasaan, dan pengaturan.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={busyAction !== null}
                  onClick={() => void handleExportJson()}
                >
                  <Download className="size-3.5" />
                  <span>Ekspor JSON</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={busyAction !== null}
                  onClick={() => jsonInputRef.current?.click()}
                >
                  <Upload className="size-3.5" />
                  <span>Impor JSON</span>
                </Button>
              </div>
            </div>

            {/* CSV Transactions */}
            <div className="flex flex-col justify-between rounded-lg border border-border p-4 space-y-3">
              <div className="flex items-start gap-2.5">
                <FileSpreadsheet className="mt-0.5 size-4 shrink-0 text-foreground" />
                <div>
                  <p className="text-xs font-semibold text-foreground">
                    Transaksi (CSV / Excel)
                  </p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
                    Ekspor riwayat transaksi untuk analisis spreadsheet atau impor baris transaksi baru.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={busyAction !== null}
                  onClick={() => void handleExportCsv()}
                >
                  <Download className="size-3.5" />
                  <span>Ekspor CSV</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={busyAction !== null}
                  onClick={() => csvInputRef.current?.click()}
                >
                  <Upload className="size-3.5" />
                  <span>Impor CSV</span>
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 5. Local IndexedDB Storage Management */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle>Pengelolaan Data Lokal</CardTitle>
              <CardDescription>
                Ringkasan rekaman tersimpan di perangkat Anda (IndexedDB via Dexie.js)
              </CardDescription>
            </div>
            <Badge variant="outline" className="gap-1">
              <Database className="size-3" />
              {repositories.driver}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {statItems.map((item) => (
              <div
                key={item.label}
                className="rounded-lg border border-border bg-muted/25 px-3 py-2.5 text-center"
              >
                <p className="text-base font-semibold text-foreground num-tabular">
                  {item.value}
                </p>
                <p className="mt-0.5 text-[10px] text-muted-foreground">{item.label}</p>
              </div>
            ))}
          </div>

          <Separator />

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2 text-xs text-muted-foreground">
              <HardDrive className="mt-0.5 size-4 shrink-0" />
              <span>
                Seluruh data disimpan secara lokal di browser Anda. Lakukan ekspor JSON secara berkala sebelum membersihkan data.
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {confirmClear ? (
                <div className="flex items-center gap-1.5">
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    disabled={busyAction !== null}
                    onClick={() => void handleClearAll()}
                  >
                    Ya, Hapus Semua
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setConfirmClear(false)}
                  >
                    Batal
                  </Button>
                </div>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="text-negative hover:text-negative"
                  onClick={() => setConfirmClear(true)}
                >
                  <Trash2 className="size-3.5" />
                  <span>Hapus Semua Data</span>
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <LogoutConfirmDialog
        open={logoutDialogOpen}
        onOpenChange={setLogoutDialogOpen}
      />
    </div>
  )
}
