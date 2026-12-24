import { create } from 'zustand'
import type { Habit, JournalEntry, PersonalGoal, Task, TaskStatus } from '@/domain/models'
import { services } from '@/infrastructure/container'
import type {
  SaveHabitPayload,
  SaveJournalPayload,
  SavePersonalGoalPayload,
  SaveTaskPayload,
} from '@/services/productivity.service'
import { useDashboardStore } from './dashboard.store'

interface ProductivityState {
  tasks: Task[]
  habits: Habit[]
  personalGoals: PersonalGoal[]
  journalEntries: JournalEntry[]
  hasLoaded: boolean
  isLoading: boolean
  error: string | null

  loadProductivity: () => Promise<void>
  clearError: () => void

  createTask: (payload: SaveTaskPayload) => Promise<void>
  updateTask: (id: string, payload: SaveTaskPayload) => Promise<void>
  updateTaskStatus: (id: string, status: TaskStatus) => Promise<void>
  toggleTask: (id: string) => Promise<void>
  deleteTask: (id: string) => Promise<void>

  createHabit: (payload: SaveHabitPayload) => Promise<void>
  updateHabit: (id: string, payload: SaveHabitPayload) => Promise<void>
  toggleHabitDate: (id: string, dateKey: string) => Promise<void>
  deleteHabit: (id: string) => Promise<void>

  createPersonalGoal: (payload: SavePersonalGoalPayload) => Promise<void>
  updatePersonalGoal: (id: string, payload: SavePersonalGoalPayload) => Promise<void>
  addMilestone: (goalId: string, title: string, dueDate?: string) => Promise<void>
  toggleMilestone: (goalId: string, milestoneId: string) => Promise<void>
  deleteMilestone: (goalId: string, milestoneId: string) => Promise<void>
  deletePersonalGoal: (id: string) => Promise<void>

  createJournalEntry: (payload: SaveJournalPayload) => Promise<void>
  updateJournalEntry: (id: string, payload: SaveJournalPayload) => Promise<void>
  deleteJournalEntry: (id: string) => Promise<void>
}

async function syncProductivityViews(loadProductivity: () => Promise<void>) {
  await Promise.all([loadProductivity(), useDashboardStore.getState().loadDashboard()])
}

export const useProductivityStore = create<ProductivityState>((set, get) => ({
  tasks: [],
  habits: [],
  personalGoals: [],
  journalEntries: [],
  hasLoaded: false,
  isLoading: false,
  error: null,

  clearError: () => set({ error: null }),

  loadProductivity: async () => {
    set({ isLoading: true, error: null })
    try {
      const bundle = await services.productivity.getProductivityBundle()
      set({
        tasks: bundle.tasks,
        habits: bundle.habits,
        personalGoals: bundle.personalGoals,
        journalEntries: bundle.journalEntries,
        hasLoaded: true,
        isLoading: false,
      })
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Gagal memuat data produktivitas.',
        isLoading: false,
      })
    }
  },

  createTask: async (payload) => {
    set({ error: null })
    await services.productivity.createTask(payload)
    await syncProductivityViews(get().loadProductivity)
  },

  updateTask: async (id, payload) => {
    set({ error: null })
    await services.productivity.updateTask(id, payload)
    await syncProductivityViews(get().loadProductivity)
  },

  updateTaskStatus: async (id, status) => {
    set({ error: null })
    await services.productivity.updateTaskStatus(id, status)
    await syncProductivityViews(get().loadProductivity)
  },

  toggleTask: async (id) => {
    set({ error: null })
    await services.productivity.toggleTask(id)
    await syncProductivityViews(get().loadProductivity)
  },

  deleteTask: async (id) => {
    set({ error: null })
    await services.productivity.deleteTask(id)
    await syncProductivityViews(get().loadProductivity)
  },

  createHabit: async (payload) => {
    set({ error: null })
    await services.productivity.createHabit(payload)
    await syncProductivityViews(get().loadProductivity)
  },

  updateHabit: async (id, payload) => {
    set({ error: null })
    await services.productivity.updateHabit(id, payload)
    await syncProductivityViews(get().loadProductivity)
  },

  toggleHabitDate: async (id, dateKey) => {
    set({ error: null })
    await services.productivity.toggleHabitDate(id, dateKey)
    await syncProductivityViews(get().loadProductivity)
  },

  deleteHabit: async (id) => {
    set({ error: null })
    await services.productivity.deleteHabit(id)
    await syncProductivityViews(get().loadProductivity)
  },

  createPersonalGoal: async (payload) => {
    set({ error: null })
    await services.productivity.createPersonalGoal(payload)
    await get().loadProductivity()
  },

  updatePersonalGoal: async (id, payload) => {
    set({ error: null })
    await services.productivity.updatePersonalGoal(id, payload)
    await get().loadProductivity()
  },

  addMilestone: async (goalId, title, dueDate) => {
    set({ error: null })
    await services.productivity.addMilestone(goalId, title, dueDate)
    await get().loadProductivity()
  },

  toggleMilestone: async (goalId, milestoneId) => {
    set({ error: null })
    await services.productivity.toggleMilestone(goalId, milestoneId)
    await get().loadProductivity()
  },

  deleteMilestone: async (goalId, milestoneId) => {
    set({ error: null })
    await services.productivity.deleteMilestone(goalId, milestoneId)
    await get().loadProductivity()
  },

  deletePersonalGoal: async (id) => {
    set({ error: null })
    await services.productivity.deletePersonalGoal(id)
    await get().loadProductivity()
  },

  createJournalEntry: async (payload) => {
    set({ error: null })
    await services.productivity.createJournalEntry(payload)
    await get().loadProductivity()
  },

  updateJournalEntry: async (id, payload) => {
    set({ error: null })
    await services.productivity.updateJournalEntry(id, payload)
    await get().loadProductivity()
  },

  deleteJournalEntry: async (id) => {
    set({ error: null })
    await services.productivity.deleteJournalEntry(id)
    await get().loadProductivity()
  },
}))
