import {
  ArrowLeftRight,
  Banknote,
  Briefcase,
  Building2,
  Car,
  Coffee,
  CreditCard,
  Gamepad2,
  Gift,
  GraduationCap,
  HeartHandshake,
  HeartPulse,
  Home,
  Laptop,
  type LucideIcon,
  Plane,
  Receipt,
  Repeat,
  ShoppingBag,
  Smartphone,
  TrendingUp,
  Utensils,
} from 'lucide-react'
import type {
  AccountType,
  CategoryColorKey,
  FinancialGoal,
  PaymentMethod,
  RecurringInterval,
  TransactionCategory,
  TransactionType,
} from '@/domain/models'

export const ACCOUNT_TYPE_META: Record<
  AccountType,
  { label: string; icon: LucideIcon; badgeClass: string }
> = {
  bank: {
    label: 'Bank',
    icon: Building2,
    badgeClass: 'bg-blue-500/12 text-blue-600 dark:bg-blue-400/15 dark:text-blue-400',
  },
  ewallet: {
    label: 'E-Wallet',
    icon: Smartphone,
    badgeClass:
      'bg-violet-500/12 text-violet-600 dark:bg-violet-400/15 dark:text-violet-400',
  },
  cash: {
    label: 'Tunai',
    icon: Banknote,
    badgeClass:
      'bg-emerald-500/12 text-emerald-600 dark:bg-emerald-400/15 dark:text-emerald-400',
  },
  investment: {
    label: 'Investasi',
    icon: TrendingUp,
    badgeClass: 'bg-amber-500/12 text-amber-600 dark:bg-amber-400/15 dark:text-amber-400',
  },
}

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  bank_transfer: 'Transfer Bank',
  qris: 'QRIS',
  ewallet: 'E-Wallet',
  debit_card: 'Kartu Debit',
  credit_card: 'Kartu Kredit',
  cash: 'Tunai',
}

export const TRANSACTION_TYPE_LABELS: Record<TransactionType, string> = {
  income: 'Pemasukan',
  expense: 'Pengeluaran',
  transfer: 'Transfer',
}

export const RECURRING_INTERVAL_LABELS: Record<RecurringInterval, string> = {
  daily: 'Harian',
  weekly: 'Mingguan',
  monthly: 'Bulanan',
  yearly: 'Tahunan',
}

export const GOAL_STATUS_META: Record<
  FinancialGoal['status'],
  { label: string; badgeVariant: 'outline' | 'positive' | 'warning' }
> = {
  active: { label: 'Aktif', badgeVariant: 'outline' },
  completed: { label: 'Tercapai', badgeVariant: 'positive' },
  paused: { label: 'Dijeda', badgeVariant: 'warning' },
}

export interface CategoryIconOption {
  key: string
  label: string
  icon: LucideIcon
}

export const CATEGORY_ICON_OPTIONS: CategoryIconOption[] = [
  { key: 'utensils', label: 'Makan', icon: Utensils },
  { key: 'coffee', label: 'Kopi', icon: Coffee },
  { key: 'car', label: 'Transport', icon: Car },
  { key: 'home', label: 'Hunian', icon: Home },
  { key: 'shopping-bag', label: 'Belanja', icon: ShoppingBag },
  { key: 'heart-pulse', label: 'Kesehatan', icon: HeartPulse },
  { key: 'repeat', label: 'Langganan', icon: Repeat },
  { key: 'graduation-cap', label: 'Pendidikan', icon: GraduationCap },
  { key: 'credit-card', label: 'Cicilan', icon: CreditCard },
  { key: 'heart-handshake', label: 'Sosial', icon: HeartHandshake },
  { key: 'gamepad-2', label: 'Hiburan', icon: Gamepad2 },
  { key: 'plane', label: 'Liburan', icon: Plane },
  { key: 'gift', label: 'Hadiah', icon: Gift },
  { key: 'briefcase', label: 'Gaji', icon: Briefcase },
  { key: 'laptop', label: 'Proyek', icon: Laptop },
  { key: 'trending-up', label: 'Investasi', icon: TrendingUp },
  { key: 'receipt', label: 'Lainnya', icon: Receipt },
]

export const ICON_BY_KEY: Record<string, LucideIcon> = Object.fromEntries(
  CATEGORY_ICON_OPTIONS.map((o) => [o.key, o.icon]),
)

export interface CategoryColorOption {
  key: CategoryColorKey
  label: string
  swatchClass: string
  badgeClass: string
}

export const CATEGORY_COLOR_OPTIONS: CategoryColorOption[] = [
  {
    key: 'indigo',
    label: 'Indigo',
    swatchClass: 'bg-indigo-500',
    badgeClass:
      'bg-indigo-500/12 text-indigo-600 dark:bg-indigo-400/15 dark:text-indigo-400',
  },
  {
    key: 'emerald',
    label: 'Emerald',
    swatchClass: 'bg-emerald-500',
    badgeClass:
      'bg-emerald-500/12 text-emerald-600 dark:bg-emerald-400/15 dark:text-emerald-400',
  },
  {
    key: 'orange',
    label: 'Oranye',
    swatchClass: 'bg-orange-500',
    badgeClass:
      'bg-orange-500/12 text-orange-600 dark:bg-orange-400/15 dark:text-orange-400',
  },
  {
    key: 'sky',
    label: 'Biru Langit',
    swatchClass: 'bg-sky-500',
    badgeClass: 'bg-sky-500/12 text-sky-600 dark:bg-sky-400/15 dark:text-sky-400',
  },
  {
    key: 'violet',
    label: 'Ungu',
    swatchClass: 'bg-violet-500',
    badgeClass:
      'bg-violet-500/12 text-violet-600 dark:bg-violet-400/15 dark:text-violet-400',
  },
  {
    key: 'rose',
    label: 'Merah Muda',
    swatchClass: 'bg-rose-500',
    badgeClass: 'bg-rose-500/12 text-rose-600 dark:bg-rose-400/15 dark:text-rose-400',
  },
  {
    key: 'amber',
    label: 'Kuning',
    swatchClass: 'bg-amber-500',
    badgeClass: 'bg-amber-500/12 text-amber-600 dark:bg-amber-400/15 dark:text-amber-400',
  },
  {
    key: 'teal',
    label: 'Teal',
    swatchClass: 'bg-teal-500',
    badgeClass: 'bg-teal-500/12 text-teal-600 dark:bg-teal-400/15 dark:text-teal-400',
  },
  {
    key: 'blue',
    label: 'Biru',
    swatchClass: 'bg-blue-500',
    badgeClass: 'bg-blue-500/12 text-blue-600 dark:bg-blue-400/15 dark:text-blue-400',
  },
  {
    key: 'slate',
    label: 'Netral',
    swatchClass: 'bg-slate-500',
    badgeClass:
      'bg-slate-500/12 text-slate-600 dark:bg-slate-400/15 dark:text-slate-400',
  },
]

const COLOR_BADGE_MAP: Record<CategoryColorKey, string> = Object.fromEntries(
  CATEGORY_COLOR_OPTIONS.map((c) => [c.key, c.badgeClass]),
) as Record<CategoryColorKey, string>

export function getCategoryIcon(
  categoryId: string,
  categories?: TransactionCategory[],
): LucideIcon {
  if (categoryId === 'cat-transfer') return ArrowLeftRight
  const matched = categories?.find((c) => c.id === categoryId)
  if (matched && ICON_BY_KEY[matched.icon]) {
    return ICON_BY_KEY[matched.icon]
  }
  switch (categoryId) {
    case 'cat-salary':
      return Briefcase
    case 'cat-freelance':
      return Laptop
    case 'cat-dividend':
      return TrendingUp
    case 'cat-food':
      return Utensils
    case 'cat-transport':
      return Car
    case 'cat-housing':
      return Home
    case 'cat-health':
      return HeartPulse
    case 'cat-subscription':
      return Repeat
    case 'cat-shopping':
      return ShoppingBag
    default:
      return Receipt
  }
}

export function getCategoryColorClass(
  categoryId: string,
  categories?: TransactionCategory[],
): string {
  if (categoryId === 'cat-transfer') return COLOR_BADGE_MAP.blue
  const matched = categories?.find((c) => c.id === categoryId)
  if (matched?.color && COLOR_BADGE_MAP[matched.color]) {
    return COLOR_BADGE_MAP[matched.color]
  }
  switch (categoryId) {
    case 'cat-salary':
    case 'cat-dividend':
      return COLOR_BADGE_MAP.emerald
    case 'cat-freelance':
      return COLOR_BADGE_MAP.teal
    case 'cat-food':
      return COLOR_BADGE_MAP.orange
    case 'cat-transport':
      return COLOR_BADGE_MAP.sky
    case 'cat-housing':
      return COLOR_BADGE_MAP.violet
    case 'cat-health':
      return COLOR_BADGE_MAP.rose
    case 'cat-subscription':
      return COLOR_BADGE_MAP.indigo
    case 'cat-shopping':
      return COLOR_BADGE_MAP.amber
    default:
      return COLOR_BADGE_MAP.slate
  }
}
