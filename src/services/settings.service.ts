import { z } from 'zod'
import type {
  AppPreferences,
  PaymentMethod,
  RecurringInterval,
  TransactionType,
  UserProfile,
  UserSettings,
} from '@/domain/models'
import type { KarsaBackupPayload, LocalStorageStats } from '@/domain/repositories'
import type { RepositoryRegistry } from '@/infrastructure/storage/types'
import type { FinanceService } from './finance.service'

const backupSchema = z.object({
  schemaVersion: z.literal(1),
  exportedAt: z.string(),
  data: z.object({
    accounts: z.array(z.any()).optional(),
    categories: z.array(z.any()),
    transactions: z.array(z.any()),
    budgets: z.array(z.any()),
    financialGoals: z.array(z.any()),
    debts: z.array(z.any()).optional(),
    bills: z.array(z.any()).optional(),
    allocations: z.array(z.any()).optional(),
    wishlist: z.array(z.any()).optional(),
    tasks: z.array(z.any()),
    habits: z.array(z.any()),
    personalGoals: z.array(z.any()),
    journalEntries: z.array(z.any()).optional(),
    settings: z.object({
      id: z.string(),
      profile: z.object({
        name: z.string(),
        email: z.string(),
        role: z.string(),
        avatarInitials: z.string(),
      }),
      preferences: z.object({
        currency: z.literal('IDR'),
        locale: z.literal('id-ID'),
        theme: z.enum(['light', 'dark', 'system']),
        startOfWeek: z.enum(['monday', 'sunday']),
        compactNumbers: z.boolean(),
      }),
      updatedAt: z.string(),
    }),
  }),
})

function computeInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (parts.length === 0) return 'KP'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

function escapeCsvCell(value: string | number | boolean | undefined): string {
  const raw = value === undefined ? '' : String(value)
  if (/[",\n\r]/.test(raw)) {
    return `"${raw.replace(/"/g, '""')}"`
  }
  return raw
}

function parseCsvRows(csvText: string): string[][] {
  const cleaned = csvText.replace(/^\uFEFF/, '')
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let inQuotes = false

  for (let i = 0; i < cleaned.length; i += 1) {
    const ch = cleaned[i]
    const next = cleaned[i + 1]

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"'
        i += 1
      } else if (ch === '"') {
        inQuotes = false
      } else {
        field += ch
      }
    } else if (ch === '"') {
      inQuotes = true
    } else if (ch === ',') {
      row.push(field.trim())
      field = ''
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && next === '\n') i += 1
      row.push(field.trim())
      if (row.some((cell) => cell.length > 0)) {
        rows.push(row)
      }
      row = []
      field = ''
    } else {
      field += ch
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field.trim())
    if (row.some((cell) => cell.length > 0)) {
      rows.push(row)
    }
  }

  return rows
}

const VALID_TX_TYPES = new Set<TransactionType>(['income', 'expense', 'transfer'])
const VALID_METHODS = new Set<PaymentMethod>([
  'cash',
  'bank_transfer',
  'debit_card',
  'credit_card',
  'qris',
  'ewallet',
])
const VALID_INTERVALS = new Set<RecurringInterval>([
  'daily',
  'weekly',
  'monthly',
  'yearly',
])

export interface CsvImportResult {
  imported: number
  skipped: number
}

export interface JsonImportResult {
  accounts: number
  transactions: number
  tasks: number
  habits: number
}

export class SettingsService {
  private readonly repos: RepositoryRegistry
  private readonly financeService: FinanceService

  constructor(repos: RepositoryRegistry, financeService: FinanceService) {
    this.repos = repos
    this.financeService = financeService
  }

  async getSettings(): Promise<UserSettings> {
    return this.repos.settings.get()
  }

  async getStorageStats(): Promise<LocalStorageStats> {
    return this.repos.portability.getStats()
  }

  async updateProfileAndPreferences(input: {
    profile: Omit<UserProfile, 'avatarInitials'>
    preferences: Partial<AppPreferences>
  }): Promise<UserSettings> {
    return this.repos.settings.update({
      profile: {
        name: input.profile.name.trim(),
        email: input.profile.email.trim(),
        role: input.profile.role.trim(),
        avatarInitials: computeInitials(input.profile.name),
      },
      preferences: {
        ...(await this.repos.settings.get()).preferences,
        ...input.preferences,
        currency: 'IDR',
        locale: 'id-ID',
      },
    })
  }

  async exportJsonBackup(): Promise<string> {
    const payload = await this.repos.portability.exportAll()
    return JSON.stringify(payload, null, 2)
  }

  async importJsonBackup(jsonText: string): Promise<JsonImportResult> {
    let raw: unknown
    try {
      raw = JSON.parse(jsonText)
    } catch {
      throw new Error('Format file JSON tidak valid.')
    }

    const parsed = backupSchema.safeParse(raw)
    if (!parsed.success) {
      throw new Error(
        'Struktur file backup JSON tidak sesuai dengan skema Karsa v1.',
      )
    }

    const payload = parsed.data as KarsaBackupPayload
    await this.repos.portability.importAll(payload)

    return {
      accounts: (payload.data.accounts ?? []).length,
      transactions: payload.data.transactions.length,
      tasks: payload.data.tasks.length,
      habits: payload.data.habits.length,
    }
  }

  async exportTransactionsCsv(): Promise<string> {
    const transactions = await this.repos.transactions.findAll()
    const headers = [
      'tanggal',
      'tipe',
      'judul',
      'nominal',
      'akun',
      'akun_tujuan',
      'kategori',
      'metode_pembayaran',
      'berulang',
      'interval',
      'catatan',
    ]

    const lines = [headers.join(',')]
    for (const tx of transactions) {
      lines.push(
        [
          tx.date.slice(0, 10),
          tx.type,
          tx.title,
          tx.amount,
          tx.accountName,
          tx.toAccountName ?? '',
          tx.categoryName,
          tx.paymentMethod,
          tx.isRecurring ? 'ya' : 'tidak',
          tx.recurringInterval ?? '',
          tx.notes ?? '',
        ]
          .map(escapeCsvCell)
          .join(','),
      )
    }

    // Include UTF-8 BOM for seamless Excel compatibility in Indonesia
    return `\uFEFF${lines.join('\n')}`
  }

  async importTransactionsCsv(csvText: string): Promise<CsvImportResult> {
    const rows = parseCsvRows(csvText)
    if (rows.length < 2) {
      throw new Error('File CSV kosong atau tidak memiliki baris data.')
    }

    const headers = rows[0].map((h) => h.toLowerCase())
    const colIndex = (name: string) => headers.indexOf(name)

    const idxDate = colIndex('tanggal')
    const idxType = colIndex('tipe')
    const idxTitle = colIndex('judul')
    const idxAmount = colIndex('nominal')
    const idxCategory = colIndex('kategori')
    const idxMethod = colIndex('metode_pembayaran')
    const idxRecurring = colIndex('berulang')
    const idxInterval = colIndex('interval')
    const idxNotes = colIndex('catatan')

    if (idxTitle === -1 || idxAmount === -1) {
      throw new Error(
        'Header CSV minimal harus memuat kolom "judul" dan "nominal" (gunakan format hasil Ekspor CSV).',
      )
    }

    const categories = await this.repos.categories.findAll()

    let imported = 0
    let skipped = 0

    for (let r = 1; r < rows.length; r += 1) {
      const cols = rows[r]
      const title = cols[idxTitle] ?? ''
      const rawAmount = (cols[idxAmount] ?? '').replace(/[^\d.-]/g, '')
      const amount = Number(rawAmount)

      if (!title || !Number.isFinite(amount) || amount <= 0) {
        skipped += 1
        continue
      }

      const rawType = (cols[idxType] ?? 'expense').toLowerCase() as TransactionType
      const type: TransactionType = VALID_TX_TYPES.has(rawType) ? rawType : 'expense'
      if (type === 'transfer') {
        skipped += 1
        continue
      }

      const catName = (cols[idxCategory] ?? '').toLowerCase()
      const fallbackCat =
        categories.find((c) => c.type === (type === 'income' ? 'income' : 'expense')) ??
        categories[0]
      const matchedCat =
        categories.find((c) => c.name.toLowerCase() === catName) ?? fallbackCat

      const rawMethod = (cols[idxMethod] ?? 'bank_transfer').toLowerCase() as PaymentMethod
      const paymentMethod: PaymentMethod = VALID_METHODS.has(rawMethod)
        ? rawMethod
        : 'bank_transfer'

      const rawDate = cols[idxDate] ?? ''
      const parsedDate =
        rawDate && !Number.isNaN(Date.parse(rawDate))
          ? new Date(rawDate.length === 10 ? `${rawDate}T12:00:00` : rawDate).toISOString()
          : new Date().toISOString()

      const isRecurring = ['ya', 'true', '1', 'yes'].includes(
        (cols[idxRecurring] ?? '').toLowerCase(),
      )
      const rawInterval = (cols[idxInterval] ?? '').toLowerCase() as RecurringInterval
      const recurringInterval =
        isRecurring && VALID_INTERVALS.has(rawInterval) ? rawInterval : undefined

      await this.financeService.recordTransaction({
        type,
        title,
        amount,
        categoryId: matchedCat.id,
        paymentMethod,
        date: parsedDate,
        notes: idxNotes >= 0 ? cols[idxNotes] : undefined,
        isRecurring,
        recurringInterval,
      })

      imported += 1
    }

    return { imported, skipped }
  }

  async clearAllLocalData(): Promise<void> {
    await this.repos.portability.clearAllData()
  }
}
