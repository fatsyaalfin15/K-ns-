export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent'

export type TaskStatus = 'todo' | 'in_progress' | 'done'

export interface Task {
  id: string
  title: string
  description?: string
  priority: TaskPriority
  status: TaskStatus
  dueDate?: string // YYYY-MM-DD
  dueTime?: string // HH:mm
  tags: string[]
  completedAt?: string
  createdAt: string
  updatedAt: string
}

export type HabitFrequency = 'daily' | 'weekly'

export interface Habit {
  id: string
  title: string
  category: string
  frequency: HabitFrequency
  targetPerPeriod: number
  currentStreak: number
  bestStreak: number
  completedDates: string[] // YYYY-MM-DD[]
  createdAt: string
  updatedAt: string
}

export interface Milestone {
  id: string
  title: string
  isCompleted: boolean
  dueDate?: string
}

export interface PersonalGoal {
  id: string
  title: string
  category: string
  progress: number // 0 - 100
  targetDate: string
  milestones: Milestone[]
  createdAt: string
  updatedAt: string
}

export interface TaskFilter {
  status?: TaskStatus
  priority?: TaskPriority
  dueDate?: string
  search?: string
}

export type JournalMood = 'great' | 'good' | 'neutral' | 'stressed' | 'tired'

export interface JournalEntry {
  id: string
  date: string // YYYY-MM-DD
  title: string
  content: string
  mood: JournalMood
  gratitude?: string
  financialNote?: string
  tags: string[]
  createdAt: string
  updatedAt: string
}
