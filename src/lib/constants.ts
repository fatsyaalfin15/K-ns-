export interface NavItem {
  id: string
  label: string
  shortLabel?: string
  path: string
  group: 'main' | 'finance' | 'productivity' | 'insights' | 'system'
  subGroup?: 'finance-more'
  badge?: string
  phase?: number
}

export const APP_NAME = 'Karsa'
export const APP_TAGLINE = 'Finance & Life OS'

export const NAV_GROUPS: Record<NavItem['group'], string> = {
  main: 'Utama',
  finance: 'Keuangan',
  productivity: 'Aktivitas',
  insights: 'Wawasan',
  system: 'Sistem',
}

export const NAV_ITEMS: NavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    shortLabel: 'Beranda',
    path: '/',
    group: 'main',
    phase: 1,
  },
  // 3 Primary Finance items (directly visible in Sidebar & MobileDrawer)
  {
    id: 'transactions',
    label: 'Transaksi',
    shortLabel: 'Transaksi',
    path: '/finance/transactions',
    group: 'finance',
    phase: 2,
  },
  {
    id: 'allocations',
    label: 'Alokasi Gaji',
    shortLabel: 'Alokasi',
    path: '/finance/allocations',
    group: 'finance',
    phase: 2,
  },
  {
    id: 'calculators',
    label: 'Kalkulator Finansial',
    shortLabel: 'Kalkulator',
    path: '/finance/calculators',
    group: 'finance',
    phase: 2,
  },
  // Secondary Finance items (grouped inside collapsible sub-menu)
  {
    id: 'bills',
    label: 'Tagihan & Langganan',
    shortLabel: 'Tagihan',
    path: '/finance/bills',
    group: 'finance',
    subGroup: 'finance-more',
    phase: 2,
  },
  {
    id: 'budgets',
    label: 'Anggaran',
    shortLabel: 'Anggaran',
    path: '/finance/budgets',
    group: 'finance',
    subGroup: 'finance-more',
    phase: 2,
  },
  {
    id: 'wishlist',
    label: 'Wishlist Belanja',
    shortLabel: 'Wishlist',
    path: '/finance/wishlist',
    group: 'finance',
    subGroup: 'finance-more',
    phase: 2,
  },
  {
    id: 'goals',
    label: 'Target Keuangan',
    shortLabel: 'Target',
    path: '/finance/goals',
    group: 'finance',
    subGroup: 'finance-more',
    phase: 2,
  },
  {
    id: 'debts',
    label: 'Utang & Piutang',
    shortLabel: 'Utang',
    path: '/finance/debts',
    group: 'finance',
    subGroup: 'finance-more',
    phase: 2,
  },
  {
    id: 'tasks',
    label: 'Tugas',
    shortLabel: 'Tugas',
    path: '/productivity/tasks',
    group: 'productivity',
    phase: 3,
  },
  {
    id: 'calendar',
    label: 'Kalender',
    shortLabel: 'Kalender',
    path: '/productivity/calendar',
    group: 'productivity',
    phase: 3,
  },
  {
    id: 'habits',
    label: 'Kebiasaan',
    shortLabel: 'Kebiasaan',
    path: '/productivity/habits',
    group: 'productivity',
    phase: 3,
  },
  {
    id: 'journal',
    label: 'Jurnal Harian',
    shortLabel: 'Jurnal',
    path: '/productivity/journal',
    group: 'productivity',
    phase: 3,
  },
  {
    id: 'analytics',
    label: 'Laporan & Analitik',
    shortLabel: 'Analitik',
    path: '/analytics',
    group: 'insights',
    phase: 4,
  },
  {
    id: 'settings',
    label: 'Pengaturan',
    shortLabel: 'Setelan',
    path: '/settings',
    group: 'system',
    phase: 5,
  },
]
