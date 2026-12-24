import { z } from 'zod'

export const taskFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, 'Judul tugas minimal 2 karakter')
    .max(120, 'Judul terlalu panjang'),
  description: z.string().max(400, 'Deskripsi maksimal 400 karakter').optional(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']),
  status: z.enum(['todo', 'in_progress', 'done']),
  dueDate: z.string().optional(),
  dueTime: z.string().optional(),
  tagsText: z.string().max(120).optional(),
})

export type TaskFormValues = z.infer<typeof taskFormSchema>

export const habitFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, 'Nama kebiasaan minimal 2 karakter')
    .max(80, 'Nama kebiasaan terlalu panjang'),
  category: z.string().trim().min(2, 'Pilih atau isi kategori').max(40),
  frequency: z.enum(['daily', 'weekly']),
  targetPerPeriod: z
    .number({ message: 'Masukkan angka target yang valid' })
    .int('Target harus berupa bilangan bulat')
    .min(1, 'Target minimal 1')
    .max(7, 'Target maksimal 7'),
})

export type HabitFormValues = z.infer<typeof habitFormSchema>

export const personalGoalFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, 'Judul target minimal 2 karakter')
    .max(100, 'Judul terlalu panjang'),
  category: z.string().trim().min(2, 'Kategori minimal 2 karakter').max(40),
  targetDate: z.string().min(1, 'Pilih tanggal target'),
  progress: z
    .number({ message: 'Masukkan angka progres 0–100' })
    .min(0, 'Minimal 0%')
    .max(100, 'Maksimal 100%'),
})

export type PersonalGoalFormValues = z.infer<typeof personalGoalFormSchema>
