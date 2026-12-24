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
import { calculateHabitStreaks } from '@/domain/utils/streak'
import { db, ensureDatabaseSeeded } from './karsa-db'

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

export class DexieTaskRepository implements ITaskRepository {
  async findAll(): Promise<Task[]> {
    await ensureDatabaseSeeded()
    return db.tasks.toArray()
  }

  async findById(id: string): Promise<Task | null> {
    await ensureDatabaseSeeded()
    return (await db.tasks.get(id)) ?? null
  }

  async findByFilter(filter: TaskFilter): Promise<Task[]> {
    await ensureDatabaseSeeded()
    let items = await db.tasks.toArray()
    if (filter.status) items = items.filter((t) => t.status === filter.status)
    if (filter.priority) items = items.filter((t) => t.priority === filter.priority)
    if (filter.dueDate) items = items.filter((t) => t.dueDate === filter.dueDate)
    if (filter.search) {
      const q = filter.search.trim().toLowerCase()
      items = items.filter((t) => t.title.toLowerCase().includes(q))
    }
    return items
  }

  async create(input: CreateTaskInput): Promise<Task> {
    await ensureDatabaseSeeded()
    const now = new Date().toISOString()
    const entity: Task = {
      ...input,
      id: makeId('task'),
      createdAt: now,
      updatedAt: now,
    }
    await db.tasks.add(entity)
    return entity
  }

  async update(id: string, input: UpdateTaskInput): Promise<Task> {
    await ensureDatabaseSeeded()
    const existing = await db.tasks.get(id)
    if (!existing) throw new Error(`Tugas tidak ditemukan: ${id}`)
    const updated: Task = {
      ...existing,
      ...input,
      updatedAt: new Date().toISOString(),
    }
    await db.tasks.put(updated)
    return updated
  }

  async toggleComplete(id: string): Promise<Task> {
    await ensureDatabaseSeeded()
    const existing = await db.tasks.get(id)
    if (!existing) throw new Error(`Tugas tidak ditemukan: ${id}`)
    const nextDone = existing.status !== 'done'
    const updated: Task = {
      ...existing,
      status: nextDone ? 'done' : 'todo',
      completedAt: nextDone ? new Date().toISOString() : undefined,
      updatedAt: new Date().toISOString(),
    }
    await db.tasks.put(updated)
    return updated
  }

  async delete(id: string): Promise<void> {
    await ensureDatabaseSeeded()
    await db.tasks.delete(id)
  }
}

export class DexieHabitRepository implements IHabitRepository {
  async findAll(): Promise<Habit[]> {
    await ensureDatabaseSeeded()
    return db.habits.toArray()
  }

  async findById(id: string): Promise<Habit | null> {
    await ensureDatabaseSeeded()
    return (await db.habits.get(id)) ?? null
  }

  async create(input: CreateHabitInput): Promise<Habit> {
    await ensureDatabaseSeeded()
    const now = new Date().toISOString()
    const entity: Habit = {
      ...input,
      id: makeId('hab'),
      createdAt: now,
      updatedAt: now,
    }
    await db.habits.add(entity)
    return entity
  }

  async update(id: string, input: UpdateHabitInput): Promise<Habit> {
    await ensureDatabaseSeeded()
    const existing = await db.habits.get(id)
    if (!existing) throw new Error(`Kebiasaan tidak ditemukan: ${id}`)
    const updated: Habit = {
      ...existing,
      ...input,
      updatedAt: new Date().toISOString(),
    }
    await db.habits.put(updated)
    return updated
  }

  async toggleDate(id: string, isoDate: string): Promise<Habit> {
    await ensureDatabaseSeeded()
    const existing = await db.habits.get(id)
    if (!existing) throw new Error(`Kebiasaan tidak ditemukan: ${id}`)

    const exists = existing.completedDates.includes(isoDate)
    const nextDates = exists
      ? existing.completedDates.filter((d) => d !== isoDate)
      : [...existing.completedDates, isoDate].sort()

    const { currentStreak, bestStreak } = calculateHabitStreaks(nextDates)

    const updated: Habit = {
      ...existing,
      completedDates: nextDates,
      currentStreak,
      bestStreak: Math.max(existing.bestStreak, bestStreak),
      updatedAt: new Date().toISOString(),
    }
    await db.habits.put(updated)
    return updated
  }

  async delete(id: string): Promise<void> {
    await ensureDatabaseSeeded()
    await db.habits.delete(id)
  }
}

export class DexiePersonalGoalRepository implements IPersonalGoalRepository {
  async findAll(): Promise<PersonalGoal[]> {
    await ensureDatabaseSeeded()
    return db.personalGoals.toArray()
  }

  async findById(id: string): Promise<PersonalGoal | null> {
    await ensureDatabaseSeeded()
    return (await db.personalGoals.get(id)) ?? null
  }

  async create(input: CreatePersonalGoalInput): Promise<PersonalGoal> {
    await ensureDatabaseSeeded()
    const now = new Date().toISOString()
    const entity: PersonalGoal = {
      ...input,
      id: makeId('pgoal'),
      createdAt: now,
      updatedAt: now,
    }
    await db.personalGoals.add(entity)
    return entity
  }

  async update(id: string, input: UpdatePersonalGoalInput): Promise<PersonalGoal> {
    await ensureDatabaseSeeded()
    const existing = await db.personalGoals.get(id)
    if (!existing) throw new Error(`Target pribadi tidak ditemukan: ${id}`)
    const updated: PersonalGoal = {
      ...existing,
      ...input,
      updatedAt: new Date().toISOString(),
    }
    await db.personalGoals.put(updated)
    return updated
  }

  async delete(id: string): Promise<void> {
    await ensureDatabaseSeeded()
    await db.personalGoals.delete(id)
  }
}

export class DexieJournalRepository implements IJournalRepository {
  async findAll(): Promise<JournalEntry[]> {
    await ensureDatabaseSeeded()
    const all = await db.journalEntries.toArray()
    return all.sort(
      (a, b) =>
        b.date.localeCompare(a.date) ||
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
  }

  async findById(id: string): Promise<JournalEntry | null> {
    await ensureDatabaseSeeded()
    return (await db.journalEntries.get(id)) ?? null
  }

  async create(input: CreateJournalInput): Promise<JournalEntry> {
    await ensureDatabaseSeeded()
    const now = new Date().toISOString()
    const entity: JournalEntry = {
      ...input,
      id: makeId('jrn'),
      createdAt: now,
      updatedAt: now,
    }
    await db.journalEntries.add(entity)
    return entity
  }

  async update(id: string, input: UpdateJournalInput): Promise<JournalEntry> {
    await ensureDatabaseSeeded()
    const existing = await db.journalEntries.get(id)
    if (!existing) throw new Error(`Catatan jurnal tidak ditemukan: ${id}`)
    const updated: JournalEntry = {
      ...existing,
      ...input,
      updatedAt: new Date().toISOString(),
    }
    await db.journalEntries.put(updated)
    return updated
  }

  async delete(id: string): Promise<void> {
    await ensureDatabaseSeeded()
    await db.journalEntries.delete(id)
  }
}
