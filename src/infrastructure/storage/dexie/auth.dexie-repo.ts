import type { AuthUser } from '@/domain/models'
import type { CreateAuthUserInput, IAuthRepository } from '@/domain/repositories'
import { db } from './karsa-db'

function makeUserId(): string {
  return `usr-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

export class DexieAuthRepository implements IAuthRepository {
  async findByEmail(email: string): Promise<AuthUser | null> {
    const normalized = email.trim().toLowerCase()
    const found = await db.authUsers.where('email').equals(normalized).first()
    return found ?? null
  }

  async findById(id: string): Promise<AuthUser | null> {
    return (await db.authUsers.get(id)) ?? null
  }

  async create(input: CreateAuthUserInput): Promise<AuthUser> {
    const entity: AuthUser = {
      ...input,
      id: makeUserId(),
      email: input.email.trim().toLowerCase(),
      createdAt: new Date().toISOString(),
    }
    await db.authUsers.add(entity)
    return entity
  }
}
