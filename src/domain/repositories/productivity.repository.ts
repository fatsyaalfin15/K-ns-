import type {
  Habit,
  JournalEntry,
  PersonalGoal,
  Task,
  TaskFilter,
} from '@/domain/models'
import type { IBaseRepository } from './base.repository'

export type CreateTaskInput = Omit<Task, 'id' | 'createdAt' | 'updatedAt'>
export type UpdateTaskInput = Partial<CreateTaskInput>

export type CreateHabitInput = Omit<Habit, 'id' | 'createdAt' | 'updatedAt'>
export type UpdateHabitInput = Partial<CreateHabitInput>

export type CreatePersonalGoalInput = Omit<PersonalGoal, 'id' | 'createdAt' | 'updatedAt'>
export type UpdatePersonalGoalInput = Partial<CreatePersonalGoalInput>

export type CreateJournalInput = Omit<JournalEntry, 'id' | 'createdAt' | 'updatedAt'>
export type UpdateJournalInput = Partial<CreateJournalInput>

export interface ITaskRepository
  extends IBaseRepository<Task, CreateTaskInput, UpdateTaskInput> {
  findByFilter(filter: TaskFilter): Promise<Task[]>
  toggleComplete(id: string): Promise<Task>
}

export interface IHabitRepository
  extends IBaseRepository<Habit, CreateHabitInput, UpdateHabitInput> {
  toggleDate(id: string, isoDate: string): Promise<Habit>
}

export type IPersonalGoalRepository = IBaseRepository<
  PersonalGoal,
  CreatePersonalGoalInput,
  UpdatePersonalGoalInput
>

export type IJournalRepository = IBaseRepository<
  JournalEntry,
  CreateJournalInput,
  UpdateJournalInput
>
