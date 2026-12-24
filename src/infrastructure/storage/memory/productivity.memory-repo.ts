import type { Habit, JournalEntry, PersonalGoal, Task, TaskFilter } from '@/domain/models'
import type {
  CreateHabitInput,
  CreateJournalInput,
  CreatePersonalGoalInput,
  CreateTaskInput,
  IHabitRepository,
  IJournalRepository,
  IPersonalGoalRepository,
  ITaskRepository,
  UpdateHabitInput,
  UpdateJournalInput,
  UpdatePersonalGoalInput,
  UpdateTaskInput,
} from '@/domain/repositories'
function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

export class MemoryTaskRepository implements ITaskRepository {
  private items: Task[] = []

  async findAll(): Promise<Task[]> {
    return structuredClone(this.items)
  }

  async findById(id: string): Promise<Task | null> {
    const found = this.items.find((t) => t.id === id)
    return found ? structuredClone(found) : null
  }

  async findByFilter(filter: TaskFilter): Promise<Task[]> {
    let result = [...this.items]
    if (filter.status) result = result.filter((t) => t.status === filter.status)
    if (filter.priority) result = result.filter((t) => t.priority === filter.priority)
    if (filter.dueDate) result = result.filter((t) => t.dueDate === filter.dueDate)
    if (filter.search) {
      const q = filter.search.toLowerCase()
      result = result.filter((t) => t.title.toLowerCase().includes(q))
    }
    return structuredClone(result)
  }

  async create(input: CreateTaskInput): Promise<Task> {
    const now = new Date().toISOString()
    const created: Task = {
      ...input,
      id: makeId('task'),
      createdAt: now,
      updatedAt: now,
    }
    this.items.unshift(created)
    return structuredClone(created)
  }

  async update(id: string, input: UpdateTaskInput): Promise<Task> {
    const index = this.items.findIndex((t) => t.id === id)
    if (index === -1) throw new Error(`Task not found: ${id}`)
    const updated: Task = {
      ...this.items[index],
      ...input,
      updatedAt: new Date().toISOString(),
    }
    this.items[index] = updated
    return structuredClone(updated)
  }

  async toggleComplete(id: string): Promise<Task> {
    const index = this.items.findIndex((t) => t.id === id)
    if (index === -1) throw new Error(`Task not found: ${id}`)
    const current = this.items[index]
    const nextDone = current.status !== 'done'
    const updated: Task = {
      ...current,
      status: nextDone ? 'done' : 'todo',
      completedAt: nextDone ? new Date().toISOString() : undefined,
      updatedAt: new Date().toISOString(),
    }
    this.items[index] = updated
    return structuredClone(updated)
  }

  async delete(id: string): Promise<void> {
    this.items = this.items.filter((t) => t.id !== id)
  }
}

export class MemoryHabitRepository implements IHabitRepository {
  private items: Habit[] = []

  async findAll(): Promise<Habit[]> {
    return structuredClone(this.items)
  }

  async findById(id: string): Promise<Habit | null> {
    const found = this.items.find((h) => h.id === id)
    return found ? structuredClone(found) : null
  }

  async create(input: CreateHabitInput): Promise<Habit> {
    const now = new Date().toISOString()
    const created: Habit = {
      ...input,
      id: makeId('hab'),
      createdAt: now,
      updatedAt: now,
    }
    this.items.push(created)
    return structuredClone(created)
  }

  async update(id: string, input: UpdateHabitInput): Promise<Habit> {
    const index = this.items.findIndex((h) => h.id === id)
    if (index === -1) throw new Error(`Habit not found: ${id}`)
    const updated: Habit = {
      ...this.items[index],
      ...input,
      updatedAt: new Date().toISOString(),
    }
    this.items[index] = updated
    return structuredClone(updated)
  }

  async toggleDate(id: string, isoDate: string): Promise<Habit> {
    const index = this.items.findIndex((h) => h.id === id)
    if (index === -1) throw new Error(`Habit not found: ${id}`)
    const current = this.items[index]
    const exists = current.completedDates.includes(isoDate)

    const nextDates = exists
      ? current.completedDates.filter((d) => d !== isoDate)
      : [...current.completedDates, isoDate].sort()

    const nextStreak = exists
      ? Math.max(0, current.currentStreak - 1)
      : current.currentStreak + 1

    const updated: Habit = {
      ...current,
      completedDates: nextDates,
      currentStreak: nextStreak,
      bestStreak: Math.max(current.bestStreak, nextStreak),
      updatedAt: new Date().toISOString(),
    }
    this.items[index] = updated
    return structuredClone(updated)
  }

  async delete(id: string): Promise<void> {
    this.items = this.items.filter((h) => h.id !== id)
  }
}

export class MemoryPersonalGoalRepository implements IPersonalGoalRepository {
  private items: PersonalGoal[] = []

  async findAll(): Promise<PersonalGoal[]> {
    return structuredClone(this.items)
  }

  async findById(id: string): Promise<PersonalGoal | null> {
    const found = this.items.find((g) => g.id === id)
    return found ? structuredClone(found) : null
  }

  async create(input: CreatePersonalGoalInput): Promise<PersonalGoal> {
    const now = new Date().toISOString()
    const created: PersonalGoal = {
      ...input,
      id: makeId('pgoal'),
      createdAt: now,
      updatedAt: now,
    }
    this.items.push(created)
    return structuredClone(created)
  }

  async update(id: string, input: UpdatePersonalGoalInput): Promise<PersonalGoal> {
    const index = this.items.findIndex((g) => g.id === id)
    if (index === -1) throw new Error(`Personal goal not found: ${id}`)
    const updated: PersonalGoal = {
      ...this.items[index],
      ...input,
      updatedAt: new Date().toISOString(),
    }
    this.items[index] = updated
    return structuredClone(updated)
  }

  async delete(id: string): Promise<void> {
    this.items = this.items.filter((g) => g.id !== id)
  }
}

export class MemoryJournalRepository implements IJournalRepository {
  private items: JournalEntry[] = []

  async findAll(): Promise<JournalEntry[]> {
    return structuredClone(
      [...this.items].sort((a, b) => b.date.localeCompare(a.date)),
    )
  }

  async findById(id: string): Promise<JournalEntry | null> {
    const found = this.items.find((j) => j.id === id)
    return found ? structuredClone(found) : null
  }

  async create(input: CreateJournalInput): Promise<JournalEntry> {
    const now = new Date().toISOString()
    const created: JournalEntry = { ...input, id: makeId('jrn'), createdAt: now, updatedAt: now }
    this.items.unshift(created)
    return structuredClone(created)
  }

  async update(id: string, input: UpdateJournalInput): Promise<JournalEntry> {
    const idx = this.items.findIndex((j) => j.id === id)
    if (idx === -1) throw new Error(`Journal not found: ${id}`)
    const updated: JournalEntry = { ...this.items[idx], ...input, updatedAt: new Date().toISOString() }
    this.items[idx] = updated
    return structuredClone(updated)
  }

  async delete(id: string): Promise<void> {
    this.items = this.items.filter((j) => j.id !== id)
  }
}
