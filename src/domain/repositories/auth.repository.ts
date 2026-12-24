import type { AuthUser } from '@/domain/models'

export type CreateAuthUserInput = Omit<AuthUser, 'id' | 'createdAt'>

export interface IAuthRepository {
  findByEmail(email: string): Promise<AuthUser | null>
  findById(id: string): Promise<AuthUser | null>
  create(input: CreateAuthUserInput): Promise<AuthUser>
}
