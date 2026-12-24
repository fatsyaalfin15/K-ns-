import type { AuthUser } from '@/domain/models'
import type { CreateAuthUserInput, IAuthRepository } from '@/domain/repositories'

export class MemoryAuthRepository implements IAuthRepository {
  private users: AuthUser[] = []

  async findByEmail(email: string): Promise<AuthUser | null> {
    const normalized = email.trim().toLowerCase()
    const found = this.users.find((u) => u.email === normalized)
    return found ? structuredClone(found) : null
  }

  async findById(id: string): Promise<AuthUser | null> {
    const found = this.users.find((u) => u.id === id)
    return found ? structuredClone(found) : null
  }

  async create(input: CreateAuthUserInput): Promise<AuthUser> {
    const entity: AuthUser = {
      ...input,
      id: `usr-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      email: input.email.trim().toLowerCase(),
      createdAt: new Date().toISOString(),
    }
    this.users.push(entity)
    return structuredClone(entity)
  }
}
