import {
  ArrowLeftRight,
  BarChart3,
  BellRing,
  BookHeart,
  Calculator,
  Calendar,
  CheckSquare,
  Flame,
  HandCoins,
  Layers,
  LayoutDashboard,
  type LucideIcon,
  PieChart,
  Settings,
  ShoppingBag,
  Target,
} from 'lucide-react'

export const NAV_ICON_MAP: Record<string, LucideIcon> = {
  dashboard: LayoutDashboard,
  transactions: ArrowLeftRight,
  bills: BellRing,
  allocations: Layers,
  budgets: PieChart,
  wishlist: ShoppingBag,
  goals: Target,
  debts: HandCoins,
  calculators: Calculator,
  tasks: CheckSquare,
  calendar: Calendar,
  habits: Flame,
  journal: BookHeart,
  analytics: BarChart3,
  settings: Settings,
}

export interface NavColorStyle {
  iconColor: string
  badgeBg: string
  activeBg: string
}

export const NAV_COLOR_MAP: Record<string, NavColorStyle> = {
  dashboard: {
    iconColor: 'text-indigo-600 dark:text-indigo-400',
    badgeBg: 'bg-indigo-500/12 dark:bg-indigo-400/15',
    activeBg: 'bg-indigo-600 text-white dark:bg-indigo-500',
  },
  transactions: {
    iconColor: 'text-emerald-600 dark:text-emerald-400',
    badgeBg: 'bg-emerald-500/12 dark:bg-emerald-400/15',
    activeBg: 'bg-emerald-600 text-white dark:bg-emerald-500',
  },
  bills: {
    iconColor: 'text-blue-600 dark:text-blue-400',
    badgeBg: 'bg-blue-500/12 dark:bg-blue-400/15',
    activeBg: 'bg-blue-600 text-white dark:bg-blue-500',
  },
  allocations: {
    iconColor: 'text-teal-600 dark:text-teal-400',
    badgeBg: 'bg-teal-500/12 dark:bg-teal-400/15',
    activeBg: 'bg-teal-600 text-white dark:bg-teal-500',
  },
  budgets: {
    iconColor: 'text-amber-600 dark:text-amber-400',
    badgeBg: 'bg-amber-500/12 dark:bg-amber-400/15',
    activeBg: 'bg-amber-500 text-white dark:bg-amber-500',
  },
  wishlist: {
    iconColor: 'text-rose-600 dark:text-rose-400',
    badgeBg: 'bg-rose-500/12 dark:bg-rose-400/15',
    activeBg: 'bg-rose-600 text-white dark:bg-rose-500',
  },
  goals: {
    iconColor: 'text-violet-600 dark:text-violet-400',
    badgeBg: 'bg-violet-500/12 dark:bg-violet-400/15',
    activeBg: 'bg-violet-600 text-white dark:bg-violet-500',
  },
  debts: {
    iconColor: 'text-pink-600 dark:text-pink-400',
    badgeBg: 'bg-pink-500/12 dark:bg-pink-400/15',
    activeBg: 'bg-pink-600 text-white dark:bg-pink-500',
  },
  calculators: {
    iconColor: 'text-cyan-600 dark:text-cyan-400',
    badgeBg: 'bg-cyan-500/12 dark:bg-cyan-400/15',
    activeBg: 'bg-cyan-600 text-white dark:bg-cyan-500',
  },
  tasks: {
    iconColor: 'text-sky-600 dark:text-sky-400',
    badgeBg: 'bg-sky-500/12 dark:bg-sky-400/15',
    activeBg: 'bg-sky-600 text-white dark:bg-sky-500',
  },
  calendar: {
    iconColor: 'text-red-600 dark:text-red-400',
    badgeBg: 'bg-red-500/12 dark:bg-red-400/15',
    activeBg: 'bg-red-600 text-white dark:bg-red-500',
  },
  habits: {
    iconColor: 'text-orange-600 dark:text-orange-400',
    badgeBg: 'bg-orange-500/12 dark:bg-orange-400/15',
    activeBg: 'bg-orange-500 text-white dark:bg-orange-500',
  },
  journal: {
    iconColor: 'text-fuchsia-600 dark:text-fuchsia-400',
    badgeBg: 'bg-fuchsia-500/12 dark:bg-fuchsia-400/15',
    activeBg: 'bg-fuchsia-600 text-white dark:bg-fuchsia-500',
  },
  analytics: {
    iconColor: 'text-emerald-600 dark:text-emerald-400',
    badgeBg: 'bg-emerald-500/12 dark:bg-emerald-400/15',
    activeBg: 'bg-emerald-600 text-white dark:bg-emerald-500',
  },
  settings: {
    iconColor: 'text-slate-600 dark:text-slate-400',
    badgeBg: 'bg-slate-500/12 dark:bg-slate-400/15',
    activeBg: 'bg-slate-700 text-white dark:bg-slate-600',
  },
}

const DEFAULT_NAV_COLOR: NavColorStyle = {
  iconColor: 'text-indigo-600 dark:text-indigo-400',
  badgeBg: 'bg-indigo-500/12',
  activeBg: 'bg-indigo-600 text-white',
}

export function getNavColor(id: string): NavColorStyle {
  return NAV_COLOR_MAP[id] ?? DEFAULT_NAV_COLOR
}
