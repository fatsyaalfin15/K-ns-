/**
 * Generic async Repository contract.
 * Designed so storage implementations (In-Memory, Dexie IndexedDB, or Node.js REST API + PostgreSQL)
 * can be swapped transparently without modifying UI components or business services.
 */
export interface IBaseRepository<TEntity extends { id: string }, TCreateInput, TUpdateInput> {
  findAll(): Promise<TEntity[]>
  findById(id: string): Promise<TEntity | null>
  create(input: TCreateInput): Promise<TEntity>
  update(id: string, input: TUpdateInput): Promise<TEntity>
  delete(id: string): Promise<void>
}
