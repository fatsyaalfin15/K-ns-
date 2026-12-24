import type {
  Account,
  AllocationEnvelope,
  BillSubscription,
  Budget,
  CashflowPoint,
  DebtRecord,
  FinancialGoal,
  Transaction,
  TransactionCategory,
  TransactionFilter,
  WishlistItem,
} from '@/domain/models'
import type { IBaseRepository } from './base.repository'

export type CreateAccountInput = Omit<Account, 'id' | 'createdAt' | 'updatedAt'>
export type UpdateAccountInput = Partial<CreateAccountInput>

export type CreateTransactionInput = Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>
export type UpdateTransactionInput = Partial<CreateTransactionInput>

export type CreateBudgetInput = Omit<Budget, 'id' | 'createdAt' | 'updatedAt'>
export type UpdateBudgetInput = Partial<CreateBudgetInput>

export type CreateFinancialGoalInput = Omit<FinancialGoal, 'id' | 'createdAt' | 'updatedAt'>
export type UpdateFinancialGoalInput = Partial<CreateFinancialGoalInput>

export type CreateDebtInput = Omit<DebtRecord, 'id' | 'createdAt' | 'updatedAt'>
export type UpdateDebtInput = Partial<CreateDebtInput>

export type CreateBillInput = Omit<BillSubscription, 'id' | 'createdAt' | 'updatedAt'>
export type UpdateBillInput = Partial<CreateBillInput>

export type CreateAllocationInput = Omit<AllocationEnvelope, 'id' | 'createdAt' | 'updatedAt'>
export type UpdateAllocationInput = Partial<CreateAllocationInput>

export type CreateWishlistInput = Omit<WishlistItem, 'id' | 'createdAt' | 'updatedAt'>
export type UpdateWishlistInput = Partial<CreateWishlistInput>

export interface IAccountRepository
  extends IBaseRepository<Account, CreateAccountInput, UpdateAccountInput> {
  findActive(): Promise<Account[]>
}

export interface ITransactionRepository
  extends IBaseRepository<Transaction, CreateTransactionInput, UpdateTransactionInput> {
  findByFilter(filter: TransactionFilter): Promise<Transaction[]>
  getMonthlyCashflow(months: number): Promise<CashflowPoint[]>
}

export type CreateCategoryInput = Omit<TransactionCategory, 'id'>
export type UpdateCategoryInput = Partial<CreateCategoryInput>

export interface ICategoryRepository {
  findAll(): Promise<TransactionCategory[]>
  findByType(type: 'income' | 'expense'): Promise<TransactionCategory[]>
  findById(id: string): Promise<TransactionCategory | null>
  create(input: CreateCategoryInput): Promise<TransactionCategory>
  update(id: string, input: UpdateCategoryInput): Promise<TransactionCategory>
  delete(id: string): Promise<void>
}

export interface IBudgetRepository
  extends IBaseRepository<Budget, CreateBudgetInput, UpdateBudgetInput> {
  findByMonth(month: string): Promise<Budget[]>
}

export interface IFinancialGoalRepository
  extends IBaseRepository<FinancialGoal, CreateFinancialGoalInput, UpdateFinancialGoalInput> {
  findActive(): Promise<FinancialGoal[]>
}

export type IDebtRepository = IBaseRepository<
  DebtRecord,
  CreateDebtInput,
  UpdateDebtInput
>

export type IBillRepository = IBaseRepository<
  BillSubscription,
  CreateBillInput,
  UpdateBillInput
>

export type IAllocationRepository = IBaseRepository<
  AllocationEnvelope,
  CreateAllocationInput,
  UpdateAllocationInput
>

export type IWishlistRepository = IBaseRepository<
  WishlistItem,
  CreateWishlistInput,
  UpdateWishlistInput
>
