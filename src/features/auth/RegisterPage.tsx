import { zodResolver } from '@hookform/resolvers/zod'
import {
  ArrowRight,
  Check,
  CheckCircle2,
  CheckSquare,
  Eye,
  EyeOff,
  Layers,
  Lock,
  Mail,
  User,
  Wallet,
} from 'lucide-react'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { AuthUser, PublicAuthUser } from '@/domain/models'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/store/auth.store'
import { AuthLayout } from './AuthLayout'

const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Nama lengkap minimal 2 karakter').max(80),
    email: z.string().trim().email('Masukkan alamat email yang valid'),
    password: z
      .string()
      .min(8, 'Kata sandi minimal 8 karakter')
      .regex(/[A-Z]/, 'Wajib mengandung huruf besar (A–Z)')
      .regex(/[a-z]/, 'Wajib mengandung huruf kecil (a–z)')
      .regex(/[0-9]/, 'Wajib mengandung angka (0–9)')
      .regex(/[^A-Za-z0-9]/, 'Wajib mengandung simbol (!@#$%^&* dll.)'),
    confirmPassword: z.string().min(1, 'Konfirmasi kata sandi wajib diisi'),
    focusGoal: z.enum(['finance', 'productivity', 'both']),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Konfirmasi kata sandi tidak cocok',
  })

type RegisterFormValues = z.infer<typeof registerSchema>

const FOCUS_OPTIONS: {
  value: AuthUser['focusGoal']
  label: string
  icon: typeof Wallet
  activeClass: string
}[] = [
  {
    value: 'finance',
    label: 'Keuangan',
    icon: Wallet,
    activeClass:
      'border-emerald-500 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300',
  },
  {
    value: 'productivity',
    label: 'Aktivitas',
    icon: CheckSquare,
    activeClass: 'border-sky-500 bg-sky-500/12 text-sky-700 dark:text-sky-300',
  },
  {
    value: 'both',
    label: 'Keduanya',
    icon: Layers,
    activeClass:
      'border-indigo-500 bg-indigo-500/12 text-indigo-700 dark:text-indigo-300',
  },
]

function evaluatePasswordRules(password: string) {
  return [
    { key: 'length', label: 'Min. 8 karakter', met: password.length >= 8 },
    { key: 'upper', label: 'Huruf besar (A-Z)', met: /[A-Z]/.test(password) },
    { key: 'lower', label: 'Huruf kecil (a-z)', met: /[a-z]/.test(password) },
    { key: 'number', label: 'Angka (0-9)', met: /[0-9]/.test(password) },
    { key: 'symbol', label: 'Simbol (!@#...)', met: /[^A-Za-z0-9]/.test(password) },
  ]
}

export function RegisterPage() {
  const registerUser = useAuthStore((s) => s.register)
  const navigate = useNavigate()

  const [showPassword, setShowPassword] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)
  const [registeredUser, setRegisteredUser] = useState<PublicAuthUser | null>(null)

  const {
    register,
    control,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      focusGoal: 'both',
    },
  })

  const watchedPassword = useWatch({ control, name: 'password' }) ?? ''
  const selectedFocus = useWatch({ control, name: 'focusGoal' }) ?? 'both'
  const passwordRules = evaluatePasswordRules(watchedPassword)
  const metCount = passwordRules.filter((r) => r.met).length

  const onSubmit = async (values: RegisterFormValues) => {
    setAuthError(null)
    try {
      const created = await registerUser({
        name: values.name,
        email: values.email,
        password: values.password,
        focusGoal: values.focusGoal,
      })
      setRegisteredUser(created)
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Gagal membuat akun.')
    }
  }

  const goToLogin = () => {
    const email = registeredUser?.email ?? ''
    setRegisteredUser(null)
    navigate('/login', { replace: true, state: { email } })
  }

  return (
    <>
      <AuthLayout
        title="Buat akun baru"
        subtitle="Mulai atur keuangan, simpan bukti transaksi, dan kelola target Anda."
        footer={
          <>
            Sudah punya akun?{' '}
            <Link
              to="/login"
              className="font-semibold text-primary hover:underline underline-offset-4"
            >
              Masuk di sini
            </Link>
          </>
        }
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="reg-name">Nama Lengkap</Label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="reg-name"
                autoComplete="name"
                placeholder="Nama lengkap Anda"
                className="h-11 rounded-xl pl-10"
                {...register('name')}
              />
            </div>
            {errors.name && (
              <p className="text-[11px] text-negative">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="reg-email">Email</Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="reg-email"
                type="email"
                autoComplete="email"
                placeholder="nama@email.com"
                className="h-11 rounded-xl pl-10"
                {...register('email')}
              />
            </div>
            {errors.email && (
              <p className="text-[11px] text-negative">{errors.email.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="reg-password">Kata Sandi</Label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Min. 8 karakter"
                  className="h-11 rounded-xl pl-9 pr-9"
                  {...register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Sembunyikan sandi' : 'Tampilkan sandi'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="size-3.5" />
                  ) : (
                    <Eye className="size-3.5" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="text-[11px] text-negative">{errors.password.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reg-confirm">Ulangi Sandi</Label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="reg-confirm"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Ketik ulang sandi"
                  className="h-11 rounded-xl pl-9"
                  {...register('confirmPassword')}
                />
              </div>
              {errors.confirmPassword && (
                <p className="text-[11px] text-negative">
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>
          </div>

          {/* Live Password Requirements Checklist */}
          <div className="rounded-xl border border-border/80 bg-muted/35 p-3 space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-medium text-muted-foreground">Syarat Kata Sandi</span>
              <span
                className={cn(
                  'font-semibold num-tabular',
                  metCount === passwordRules.length
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-muted-foreground',
                )}
              >
                {metCount}/{passwordRules.length} terpenuhi
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {passwordRules.map((rule) => (
                <span
                  key={rule.key}
                  className={cn(
                    'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-medium transition-colors',
                    rule.met
                      ? 'border-emerald-500/30 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                      : 'border-border bg-card text-muted-foreground',
                  )}
                >
                  <Check
                    className={cn(
                      'size-2.5',
                      rule.met ? 'opacity-100' : 'opacity-30',
                    )}
                  />
                  {rule.label}
                </span>
              ))}
            </div>
          </div>

          {/* Compact Focus Selector */}
          <div className="space-y-1.5">
            <Label>Fokus Utama</Label>
            <div className="grid grid-cols-3 gap-2">
              {FOCUS_OPTIONS.map((opt) => {
                const Icon = opt.icon
                const active = selectedFocus === opt.value
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setValue('focusGoal', opt.value)}
                    className={cn(
                      'flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-medium transition-all cursor-pointer',
                      active
                        ? opt.activeClass
                        : 'border-border bg-card text-muted-foreground hover:bg-muted/50 hover:text-foreground',
                    )}
                  >
                    <Icon className="size-3.5" />
                    <span>{opt.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {authError && (
            <div className="rounded-xl border border-destructive/30 bg-negative-muted px-3.5 py-2.5 text-xs font-medium text-negative">
              {authError}
            </div>
          )}

          <Button
            type="submit"
            disabled={isSubmitting}
            className="mt-1 h-11 w-full rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-emerald-600 text-sm font-semibold text-white shadow-md shadow-indigo-500/25 transition-opacity hover:opacity-95"
          >
            <span>{isSubmitting ? 'Membuat Akun...' : 'Daftar'}</span>
            <ArrowRight className="size-4" />
          </Button>
        </form>
      </AuthLayout>

      {/* Registration Success Popup -> Redirects to Login */}
      <Dialog
        open={Boolean(registeredUser)}
        onOpenChange={(open) => {
          if (!open && registeredUser) goToLogin()
        }}
      >
        <DialogContent hideClose className="max-w-sm text-center p-6 sm:p-7">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="size-7" />
          </div>

          <div className="space-y-1.5">
            <DialogTitle className="text-lg font-bold text-foreground">
              Pendaftaran Berhasil!
            </DialogTitle>
            <DialogDescription className="text-xs leading-relaxed">
              Akun atas nama{' '}
              <strong className="font-semibold text-foreground">
                {registeredUser?.name}
              </strong>{' '}
              ({registeredUser?.email}) telah berhasil dibuat. Silakan masuk menggunakan email dan kata sandi Anda.
            </DialogDescription>
          </div>

          <Button
            type="button"
            onClick={goToLogin}
            className="mt-2 h-10 w-full rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-600 text-sm font-semibold text-white hover:opacity-95"
          >
            <span>Lanjut ke Halaman Masuk</span>
            <ArrowRight className="size-4" />
          </Button>
        </DialogContent>
      </Dialog>
    </>
  )
}
