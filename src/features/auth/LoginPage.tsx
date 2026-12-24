import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowRight, Eye, EyeOff, Lock, Mail } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuthStore } from '@/store/auth.store'
import { useAuthTransitionStore } from '@/store/auth-transition.store'
import { AuthLayout } from './AuthLayout'

const loginSchema = z.object({
  email: z.string().trim().email('Masukkan alamat email yang valid'),
  password: z.string().min(6, 'Kata sandi minimal 6 karakter'),
})

type LoginFormValues = z.infer<typeof loginSchema>

export function LoginPage() {
  const login = useAuthStore((s) => s.login)
  const playLoginTransition = useAuthTransitionStore((s) => s.playLoginTransition)
  const navigate = useNavigate()
  const location = useLocation()
  const prefilledEmail =
    (location.state as { email?: string } | null)?.email ?? ''

  const [showPassword, setShowPassword] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: prefilledEmail,
      password: '',
    },
  })

  const onSubmit = async (values: LoginFormValues) => {
    setAuthError(null)
    try {
      const session = await login(values)
      playLoginTransition(session.user.name, () => {
        navigate('/', { replace: true })
      })
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Gagal masuk ke akun.')
    }
  }

  return (
    <AuthLayout
      title="Masuk ke akun Anda"
      subtitle="Kelola keuangan pribadi, anggaran, dan target harian Anda di satu tempat."
      footer={
        <>
          Belum punya akun?{' '}
          <Link
            to="/register"
            className="font-semibold text-primary hover:underline underline-offset-4"
          >
            Daftar sekarang
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="login-email">Email</Label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="login-email"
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

        <div className="space-y-1.5">
          <Label htmlFor="login-password">Kata Sandi</Label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Masukkan kata sandi"
              className="h-11 rounded-xl pl-10 pr-10"
              {...register('password')}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Sembunyikan sandi' : 'Tampilkan sandi'}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
            </button>
          </div>
          {errors.password && (
            <p className="text-[11px] text-negative">{errors.password.message}</p>
          )}
        </div>

        {authError && (
          <div className="rounded-xl border border-destructive/30 bg-negative-muted px-3.5 py-2.5 text-xs font-medium text-negative">
            {authError}
          </div>
        )}

        <Button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 h-11 w-full rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-600 text-sm font-semibold text-white shadow-md shadow-indigo-500/25 transition-opacity hover:opacity-95"
        >
          <span>{isSubmitting ? 'Memverifikasi...' : 'Masuk'}</span>
          <ArrowRight className="size-4" />
        </Button>
      </form>
    </AuthLayout>
  )
}
