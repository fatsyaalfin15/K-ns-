import type { AuthSession, AuthUser, PublicAuthUser } from '@/domain/models'
import type { RepositoryRegistry } from '@/infrastructure/storage/types'

const AUTH_SALT = 'karsa-auth-v1::'

export interface RegisterPayload {
  name: string
  email: string
  password: string
  focusGoal: AuthUser['focusGoal']
}

export interface LoginPayload {
  email: string
  password: string
}

async function hashPassword(password: string): Promise<string> {
  const input = `${AUTH_SALT}${password}`
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(input)
    const digest = await crypto.subtle.digest('SHA-256', encoded)
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
  }
  let h = 2166136261
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return `fnv-${(h >>> 0).toString(16)}`
}

function makeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'KP'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

function toPublicUser(user: AuthUser): PublicAuthUser {
  const { passwordHash: _ignored, ...rest } = user
  void _ignored
  return rest
}

/**
 * Auth business logic service built on IAuthRepository.
 * Ready to swap seamlessly to Node.js JWT REST API (/api/auth/*) in the future.
 */
export class AuthService {
  private readonly repos: RepositoryRegistry

  constructor(repos: RepositoryRegistry) {
    this.repos = repos
  }

  private async syncWorkspaceProfile(user: PublicAuthUser): Promise<void> {
    const roleLabel =
      user.focusGoal === 'finance'
        ? 'Fokus Keuangan'
        : user.focusGoal === 'productivity'
          ? 'Fokus Produktivitas'
          : 'Personal Finance & Life OS'

    await this.repos.settings.update({
      profile: {
        name: user.name,
        email: user.email,
        role: roleLabel,
        avatarInitials: user.avatarInitials,
      },
    })
  }

  async register(payload: RegisterPayload): Promise<PublicAuthUser> {
    const normalizedEmail = payload.email.trim().toLowerCase()
    const existing = await this.repos.auth.findByEmail(normalizedEmail)
    if (existing) {
      throw new Error('Email sudah terdaftar. Silakan masuk dengan akun Anda.')
    }

    const pwd = payload.password
    if (
      pwd.length < 8 ||
      !/[A-Z]/.test(pwd) ||
      !/[a-z]/.test(pwd) ||
      !/[0-9]/.test(pwd) ||
      !/[^A-Za-z0-9]/.test(pwd)
    ) {
      throw new Error(
        'Kata sandi harus minimal 8 karakter dan mengandung huruf besar, huruf kecil, angka, serta simbol.',
      )
    }

    const passwordHash = await hashPassword(pwd)
    const created = await this.repos.auth.create({
      name: payload.name.trim(),
      email: normalizedEmail,
      passwordHash,
      focusGoal: payload.focusGoal,
      avatarInitials: makeInitials(payload.name),
    })

    return toPublicUser(created)
  }

  async login(payload: LoginPayload): Promise<AuthSession> {
    const normalizedEmail = payload.email.trim().toLowerCase()
    const user = await this.repos.auth.findByEmail(normalizedEmail)
    if (!user) {
      throw new Error('Email atau kata sandi tidak sesuai.')
    }

    const candidateHash = await hashPassword(payload.password)
    if (candidateHash !== user.passwordHash) {
      throw new Error('Email atau kata sandi tidak sesuai.')
    }

    const publicUser = toPublicUser(user)
    await this.syncWorkspaceProfile(publicUser)

    return {
      user: publicUser,
      loggedInAt: new Date().toISOString(),
    }
  }
}
