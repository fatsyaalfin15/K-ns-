import { z } from 'zod'

export const transactionFormSchema = z.object({
  type: z.enum(['income', 'expense']),
  title: z.string().trim().min(2, 'Judul minimal 2 karakter').max(100, 'Judul terlalu panjang'),
  amount: z
    .number({ message: 'Masukkan nominal yang valid' })
    .positive('Nominal harus lebih besar dari Rp 0'),
  categoryId: z.string().min(1, 'Pilih kategori transaksi'),
  paymentMethod: z.enum([
    'cash',
    'bank_transfer',
    'debit_card',
    'credit_card',
    'qris',
    'ewallet',
  ]),
  date: z.string().min(1, 'Pilih tanggal transaksi'),
  notes: z.string().max(300, 'Catatan maksimal 300 karakter').optional(),
  isRecurring: z.boolean(),
  recurringInterval: z.enum(['daily', 'weekly', 'monthly', 'yearly']).optional(),
})

export type TransactionFormValues = z.infer<typeof transactionFormSchema>

export const budgetFormSchema = z.object({
  categoryId: z.string().min(1, 'Pilih kategori pengeluaran'),
  limitAmount: z
    .number({ message: 'Masukkan batas anggaran yang valid' })
    .positive('Batas anggaran harus lebih besar dari Rp 0'),
})

export type BudgetFormValues = z.infer<typeof budgetFormSchema>

export const goalFormSchema = z.object({
  title: z.string().trim().min(2, 'Nama target minimal 2 karakter').max(80),
  targetAmount: z
    .number({ message: 'Masukkan nominal target yang valid' })
    .positive('Target dana harus lebih besar dari Rp 0'),
  currentAmount: z
    .number({ message: 'Masukkan saldo terkumpul yang valid' })
    .min(0, 'Saldo terkumpul tidak boleh negatif'),
  deadline: z.string().min(1, 'Pilih tenggat waktu target'),
  status: z.enum(['active', 'completed', 'paused']),
})

export type GoalFormValues = z.infer<typeof goalFormSchema>

export const goalContributeSchema = z.object({
  amount: z
    .number({ message: 'Masukkan nominal setoran yang valid' })
    .positive('Nominal setoran harus lebih besar dari Rp 0'),
})

export type GoalContributeValues = z.infer<typeof goalContributeSchema>

export const debtFormSchema = z.object({
  direction: z.enum(['payable', 'receivable']),
  personName: z.string().trim().min(2, 'Nama pihak minimal 2 karakter').max(80),
  title: z.string().trim().min(2, 'Keterangan minimal 2 karakter').max(100),
  totalAmount: z
    .number({ message: 'Masukkan nominal yang valid' })
    .positive('Total nominal harus lebih besar dari Rp 0'),
  paidAmount: z
    .number({ message: 'Masukkan nominal terbayar yang valid' })
    .min(0, 'Nominal terbayar tidak boleh negatif'),
  dueDate: z.string().optional(),
  notes: z.string().max(300).optional(),
})

export type DebtFormValues = z.infer<typeof debtFormSchema>

export const debtPaymentSchema = z.object({
  amount: z
    .number({ message: 'Masukkan nominal pembayaran yang valid' })
    .positive('Nominal pembayaran harus lebih besar dari Rp 0'),
})

export type DebtPaymentValues = z.infer<typeof debtPaymentSchema>

export const billFormSchema = z.object({
  title: z.string().trim().min(2, 'Nama tagihan minimal 2 karakter').max(80),
  categoryId: z.string().min(1, 'Pilih kategori'),
  amount: z
    .number({ message: 'Masukkan nominal tagihan yang valid' })
    .positive('Nominal harus lebih besar dari Rp 0'),
  cycle: z.enum(['monthly', 'yearly', 'weekly']),
  dueDay: z.number({ message: 'Masukkan tanggal jatuh tempo' }).int().min(1).max(31),
  paymentMethod: z.enum([
    'cash',
    'bank_transfer',
    'debit_card',
    'credit_card',
    'qris',
    'ewallet',
  ]),
  notes: z.string().max(240).optional(),
})

export type BillFormValues = z.infer<typeof billFormSchema>

export const allocationFormSchema = z.object({
  name: z.string().trim().min(2, 'Nama pos dana minimal 2 karakter').max(60),
  percentage: z
    .number({ message: 'Masukkan persentase yang valid' })
    .min(1, 'Minimal 1%')
    .max(100, 'Maksimal 100%'),
  color: z.enum([
    'emerald',
    'teal',
    'orange',
    'sky',
    'violet',
    'rose',
    'indigo',
    'amber',
    'blue',
    'slate',
  ]),
  note: z.string().max(200).optional(),
})

export type AllocationFormValues = z.infer<typeof allocationFormSchema>

export const wishlistFormSchema = z.object({
  title: z.string().trim().min(2, 'Nama barang minimal 2 karakter').max(90),
  estimatedPrice: z
    .number({ message: 'Masukkan estimasi harga yang valid' })
    .positive('Estimasi harga harus lebih besar dari Rp 0'),
  priority: z.enum(['high', 'medium', 'low']),
  categoryId: z.string().min(1, 'Pilih kategori pengeluaran'),
  enableCoolOff: z.boolean(),
  notes: z.string().max(240).optional(),
})

export type WishlistFormValues = z.infer<typeof wishlistFormSchema>
