import { PanelLeftClose, PanelLeftOpen, Search } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { APP_NAME, APP_TAGLINE, NAV_GROUPS, NAV_ITEMS, type NavItem } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { useUiStore } from '@/store/ui.store'
import { getNavColor, NAV_ICON_MAP } from './nav-icons'

const GROUP_ORDER: NavItem['group'][] = ['main', 'finance', 'productivity', 'insights', 'system']

function BrandMark() {
  return (
    <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
      <svg viewBox="0 0 24 24" className="size-4" fill="none" aria-hidden="true">
        <path
          d="M7 5.5V18.5M7 12L16.5 5.5M10.8 9.4L17.5 18.5"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  )
}

export function Sidebar() {
  const collapsed = useUiStore((s) => s.sidebarCollapsed)
  const toggleSidebar = useUiStore((s) => s.toggleSidebar)
  const setCommandOpen = useUiStore((s) => s.setCommandOpen)

  return (
    <aside
      className={cn(
        'hidden lg:flex lg:flex-col lg:shrink-0 border-r border-sidebar-border bg-sidebar transition-[width] duration-200 ease-out select-none',
        collapsed ? 'w-[72px]' : 'w-[252px]',
      )}
    >
      {/* Workspace Header */}
      <div
        className={cn(
          'flex h-15 items-center border-b border-sidebar-border px-3.5',
          collapsed ? 'justify-center' : 'justify-between gap-2',
        )}
      >
        {collapsed ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={toggleSidebar}
                aria-label="Perluas sidebar"
                className="flex size-9 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
              >
                <PanelLeftOpen className="size-4" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">Perluas Sidebar</TooltipContent>
          </Tooltip>
        ) : (
          <>
            <div className="flex items-center gap-2.5 overflow-hidden">
              <BrandMark />
              <div className="flex flex-col leading-tight min-w-0">
                <span className="truncate text-sm font-bold tracking-tight text-foreground">
                  {APP_NAME}
                </span>
                <span className="truncate text-[11px] text-muted-foreground">
                  {APP_TAGLINE}
                </span>
              </div>
            </div>

            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={toggleSidebar}
                  aria-label="Ciutkan sidebar"
                  className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
                >
                  <PanelLeftClose className="size-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="right">Ciutkan Sidebar</TooltipContent>
            </Tooltip>
          </>
        )}
      </div>

      {/* Quick Search Trigger */}
      <div className="px-3 pt-3.5 pb-1.5">
        {collapsed ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={() => setCommandOpen(true)}
                aria-label="Buka pencarian cepat"
                className="flex size-10 w-full items-center justify-center rounded-xl border border-border bg-muted/40 text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary cursor-pointer"
              >
                <Search className="size-4" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">Pencarian Cepat (Ctrl+K)</TooltipContent>
          </Tooltip>
        ) : (
          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            className="flex h-9 w-full items-center justify-between rounded-xl border border-border bg-muted/40 px-3 text-xs text-muted-foreground transition-colors hover:border-primary/30 hover:bg-muted/70 hover:text-foreground cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Search className="size-3.5" />
              <span>Cari halaman...</span>
            </span>
            <kbd className="rounded-md border border-border bg-card px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
              ⌘K
            </kbd>
          </button>
        )}
      </div>

      {/* Navigation Groups */}
      <nav
        data-tour="sidebar-nav"
        className="flex-1 overflow-y-auto px-3 py-2.5 pb-5 space-y-5"
        aria-label="Navigasi utama"
      >
        {GROUP_ORDER.map((groupKey) => {
          const items = NAV_ITEMS.filter((item) => item.group === groupKey)
          if (items.length === 0) return null

          return (
            <div key={groupKey}>
              {!collapsed && groupKey !== 'main' && (
                <div className="mb-1.5 px-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/70">
                  {NAV_GROUPS[groupKey]}
                </div>
              )}
              <ul className="space-y-1">
                {items.map((item) => {
                  const Icon = NAV_ICON_MAP[item.id]
                  const color = getNavColor(item.id)

                  const linkEl = (
                    <NavLink
                      to={item.path}
                      end={item.path === '/'}
                      className={({ isActive }) =>
                        cn(
                          'group flex items-center rounded-xl text-[13px] font-medium transition-all duration-150',
                          collapsed
                            ? 'h-10 w-full justify-center px-0'
                            : 'h-10 px-2 gap-2.5',
                          isActive
                            ? 'bg-sidebar-accent text-sidebar-accent-foreground font-semibold'
                            : 'text-sidebar-foreground hover:bg-muted/60 hover:text-foreground',
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {Icon && (
                            <span
                              className={cn(
                                'flex size-7 shrink-0 items-center justify-center rounded-lg transition-colors duration-150',
                                isActive
                                  ? color.activeBg
                                  : cn(color.badgeBg, color.iconColor),
                              )}
                            >
                              <Icon className="size-3.5" />
                            </span>
                          )}
                          {!collapsed && <span className="truncate">{item.label}</span>}
                        </>
                      )}
                    </NavLink>
                  )

                  return (
                    <li key={item.id}>
                      {collapsed ? (
                        <Tooltip>
                          <TooltipTrigger asChild>{linkEl}</TooltipTrigger>
                          <TooltipContent side="right">{item.label}</TooltipContent>
                        </Tooltip>
                      ) : (
                        linkEl
                      )}
                    </li>
                  )
                })}
              </ul>
            </div>
          )
        })}
      </nav>
    </aside>
  )
}
