import { Menu } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { useUiStore } from '@/store/ui.store'
import { getNavColor, NAV_ICON_MAP } from './nav-icons'

const MOBILE_TABS = [
  { id: 'dashboard', label: 'Beranda', path: '/' },
  { id: 'transactions', label: 'Keuangan', path: '/finance/transactions' },
  { id: 'tasks', label: 'Tugas', path: '/productivity/tasks' },
  { id: 'analytics', label: 'Analitik', path: '/analytics' },
]

export function MobileBottomNav() {
  const setMobileMenuOpen = useUiStore((s) => s.setMobileMenuOpen)

  return (
    <nav
      data-tour="mobile-nav"
      aria-label="Navigasi mobile"
      className="fixed inset-x-0 bottom-0 z-40 flex h-16 items-center justify-around border-t border-border bg-card/95 px-2 backdrop-blur-md lg:hidden"
    >
      {MOBILE_TABS.map((tab) => {
        const Icon = NAV_ICON_MAP[tab.id]
        const color = getNavColor(tab.id)
        return (
          <NavLink
            key={tab.id}
            to={tab.path}
            end={tab.path === '/'}
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center justify-center gap-0.5 rounded-xl px-3 py-1.5 text-[11px] font-medium transition-colors',
                isActive ? 'text-foreground font-semibold' : 'text-muted-foreground',
              )
            }
          >
            {({ isActive }) => (
              <>
                {Icon && (
                  <span
                    className={cn(
                      'flex size-7 items-center justify-center rounded-lg transition-colors',
                      isActive ? color.activeBg : 'bg-transparent',
                    )}
                  >
                    <Icon className="size-4" />
                  </span>
                )}
                <span>{tab.label}</span>
              </>
            )}
          </NavLink>
        )
      })}

      <button
        type="button"
        onClick={() => setMobileMenuOpen(true)}
        className="flex flex-col items-center justify-center gap-0.5 rounded-xl px-3 py-1.5 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
      >
        <span className="flex size-7 items-center justify-center rounded-lg">
          <Menu className="size-4" />
        </span>
        <span>Menu</span>
      </button>
    </nav>
  )
}
