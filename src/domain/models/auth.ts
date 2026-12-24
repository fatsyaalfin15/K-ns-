export interface AuthUser {
  id: string
  name: string
  email: string
  passwordHash: string
  focusGoal: 'finance' | 'productivity' | 'both'
  avatarInitials: string
  createdAt: string
}

export type PublicAuthUser = Omit<AuthUser, 'passwordHash'>

export interface AuthSession {
  user: PublicAuthUser
  loggedInAt: string
}
