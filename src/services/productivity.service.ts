import type {
  Habit,
  HabitFrequency,
  JournalEntry,
  JournalMood,
  Milestone,
  PersonalGoal,
  Task,
  TaskPriority,
  TaskStatus,
} from '@/domain/models'
import { calculateHabitStreaks, toLocalDateKey } from '@/domain/utils/streak'
import type { RepositoryRegistry } from '@/infrastructure/storage/types'

export interface SaveTaskPayload {
  title: string
  description?: string
  priority: TaskPriority
  status: TaskStatus
  dueDate?: string
  dueTime?: string
  tags: string[]
}

export interface SaveHabitPayload {
  title: string
  category: string
  frequency: HabitFrequency
  targetPerPeriod: number
}

export interface SavePersonalGoalPayload {
  title: string
  category: string
  targetDate: string
  progress: number
}

export interface SaveJournalPayload {
  date: string
  title: string
  content: string
  mood: JournalMood
  gratitude?: string
  financialNote?: string
  tags: string[]
}

export interface ProductivityBundle {
  tasks: Task[]
  habits: Habit[]
  personalGoals: PersonalGoal[]
  journalEntries: JournalEntry[]
}

function makeMilestoneId(): string {
  return `ms-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
}

function computeMilestoneProgress(milestones: Milestone[], fallback: number): number {
  if (milestones.length === 0) return Math.min(100, Math.max(0, Math.round(fallback)))
  const doneCount = milestones.filter((m) => m.isCompleted).length
  return Math.round((doneCount / milestones.length) * 100)
}

const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  urgent: 0,
  high: 1,
  medium: 2,
  low: 3,
}

/**
 * Pure business logic service for Productivity (Tasks, Calendar, Habits, Personal Goals).
 * Depends exclusively on Repository interfaces (storage-agnostic).
 */
export class ProductivityService {
  private readonly repos: RepositoryRegistry

  constructor(repos: RepositoryRegistry) {
    this.repos = repos
  }

  async getProductivityBundle(): Promise<ProductivityBundle> {
    const [tasks, habits, personalGoals, journalEntries] = await Promise.all([
      this.repos.tasks.findAll(),
      this.repos.habits.findAll(),
      this.repos.personalGoals.findAll(),
      this.repos.journal.findAll(),
    ])

    const sortedTasks = [...tasks].sort((a, b) => {
      if (a.status === 'done' && b.status !== 'done') return 1
      if (a.status !== 'done' && b.status === 'done') return -1
      const dateA = a.dueDate ?? '9999-12-31'
      const dateB = b.dueDate ?? '9999-12-31'
      if (dateA !== dateB) return dateA.localeCompare(dateB)
      return PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority]
    })

    const todayKey = toLocalDateKey()
    const normalizedHabits = habits.map((h) => {
      const streaks = calculateHabitStreaks(h.completedDates, todayKey)
      return {
        ...h,
        currentStreak: streaks.currentStreak,
        bestStreak: Math.max(h.bestStreak, streaks.bestStreak),
      }
    })

    return {
      tasks: sortedTasks,
      habits: normalizedHabits,
      personalGoals,
      journalEntries,
    }
  }

  // --- Tasks ---
  async createTask(payload: SaveTaskPayload): Promise<Task> {
    const isDone = payload.status === 'done'
    return this.repos.tasks.create({
      title: payload.title.trim(),
      description: payload.description?.trim() || undefined,
      priority: payload.priority,
      status: payload.status,
      dueDate: payload.dueDate || undefined,
      dueTime: payload.dueTime || undefined,
      tags: payload.tags,
      completedAt: isDone ? new Date().toISOString() : undefined,
    })
  }

  async updateTask(id: string, payload: SaveTaskPayload): Promise<Task> {
    const isDone = payload.status === 'done'
    return this.repos.tasks.update(id, {
      title: payload.title.trim(),
      description: payload.description?.trim() || undefined,
      priority: payload.priority,
      status: payload.status,
      dueDate: payload.dueDate || undefined,
      dueTime: payload.dueTime || undefined,
      tags: payload.tags,
      completedAt: isDone ? new Date().toISOString() : undefined,
    })
  }

  async updateTaskStatus(id: string, status: TaskStatus): Promise<Task> {
    return this.repos.tasks.update(id, {
      status,
      completedAt: status === 'done' ? new Date().toISOString() : undefined,
    })
  }

  async toggleTask(id: string): Promise<Task> {
    return this.repos.tasks.toggleComplete(id)
  }

  async deleteTask(id: string): Promise<void> {
    await this.repos.tasks.delete(id)
  }

  // --- Habits ---
  async createHabit(payload: SaveHabitPayload): Promise<Habit> {
    return this.repos.habits.create({
      title: payload.title.trim(),
      category: payload.category.trim(),
      frequency: payload.frequency,
      targetPerPeriod: Math.max(1, Math.round(payload.targetPerPeriod)),
      currentStreak: 0,
      bestStreak: 0,
      completedDates: [],
    })
  }

  async updateHabit(id: string, payload: SaveHabitPayload): Promise<Habit> {
    return this.repos.habits.update(id, {
      title: payload.title.trim(),
      category: payload.category.trim(),
      frequency: payload.frequency,
      targetPerPeriod: Math.max(1, Math.round(payload.targetPerPeriod)),
    })
  }

  async toggleHabitDate(id: string, dateKey: string): Promise<Habit> {
    return this.repos.habits.toggleDate(id, dateKey)
  }

  async deleteHabit(id: string): Promise<void> {
    await this.repos.habits.delete(id)
  }

  // --- Personal Goals & Milestones ---
  async createPersonalGoal(payload: SavePersonalGoalPayload): Promise<PersonalGoal> {
    return this.repos.personalGoals.create({
      title: payload.title.trim(),
      category: payload.category.trim(),
      targetDate: payload.targetDate,
      progress: Math.min(100, Math.max(0, Math.round(payload.progress))),
      milestones: [],
    })
  }

  async updatePersonalGoal(
    id: string,
    payload: SavePersonalGoalPayload,
  ): Promise<PersonalGoal> {
    const existing = await this.repos.personalGoals.findById(id)
    if (!existing) throw new Error('Target pribadi tidak ditemukan.')
    const progress =
      existing.milestones.length > 0
        ? computeMilestoneProgress(existing.milestones, payload.progress)
        : Math.min(100, Math.max(0, Math.round(payload.progress)))

    return this.repos.personalGoals.update(id, {
      title: payload.title.trim(),
      category: payload.category.trim(),
      targetDate: payload.targetDate,
      progress,
    })
  }

  async addMilestone(
    goalId: string,
    title: string,
    dueDate?: string,
  ): Promise<PersonalGoal> {
    const goal = await this.repos.personalGoals.findById(goalId)
    if (!goal) throw new Error('Target pribadi tidak ditemukan.')
    const trimmed = title.trim()
    if (!trimmed) throw new Error('Judul milestone tidak boleh kosong.')

    const nextMilestones: Milestone[] = [
      ...goal.milestones,
      {
        id: makeMilestoneId(),
        title: trimmed,
        isCompleted: false,
        dueDate: dueDate || undefined,
      },
    ]

    return this.repos.personalGoals.update(goalId, {
      milestones: nextMilestones,
      progress: computeMilestoneProgress(nextMilestones, goal.progress),
    })
  }

  async toggleMilestone(goalId: string, milestoneId: string): Promise<PersonalGoal> {
    const goal = await this.repos.personalGoals.findById(goalId)
    if (!goal) throw new Error('Target pribadi tidak ditemukan.')

    const nextMilestones = goal.milestones.map((m) =>
      m.id === milestoneId ? { ...m, isCompleted: !m.isCompleted } : m,
    )

    return this.repos.personalGoals.update(goalId, {
      milestones: nextMilestones,
      progress: computeMilestoneProgress(nextMilestones, goal.progress),
    })
  }

  async deleteMilestone(goalId: string, milestoneId: string): Promise<PersonalGoal> {
    const goal = await this.repos.personalGoals.findById(goalId)
    if (!goal) throw new Error('Target pribadi tidak ditemukan.')

    const nextMilestones = goal.milestones.filter((m) => m.id !== milestoneId)
    return this.repos.personalGoals.update(goalId, {
      milestones: nextMilestones,
      progress: computeMilestoneProgress(nextMilestones, goal.progress),
    })
  }

  async deletePersonalGoal(id: string): Promise<void> {
    await this.repos.personalGoals.delete(id)
  }

  // --- Daily Journal ---
  async createJournalEntry(payload: SaveJournalPayload): Promise<JournalEntry> {
    return this.repos.journal.create({
      date: payload.date,
      title: payload.title.trim(),
      content: payload.content.trim(),
      mood: payload.mood,
      gratitude: payload.gratitude?.trim() || undefined,
      financialNote: payload.financialNote?.trim() || undefined,
      tags: payload.tags,
    })
  }

  async updateJournalEntry(
    id: string,
    payload: SaveJournalPayload,
  ): Promise<JournalEntry> {
    return this.repos.journal.update(id, {
      date: payload.date,
      title: payload.title.trim(),
      content: payload.content.trim(),
      mood: payload.mood,
      gratitude: payload.gratitude?.trim() || undefined,
      financialNote: payload.financialNote?.trim() || undefined,
      tags: payload.tags,
    })
  }

  async deleteJournalEntry(id: string): Promise<void> {
    await this.repos.journal.delete(id)
  }
}
