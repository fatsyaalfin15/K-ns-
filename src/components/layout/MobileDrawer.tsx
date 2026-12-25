import * as DialogPrimitive from '@radix-ui/react-dialog'
import { ChevronDown, FolderKanban, X } from 'lucide-react'
import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { APP_NAME, APP_TAGLINE, NAV_GROUPS, NAV_ITEMS, type NavItem } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { useUiStore } from '@/store/ui.store'
import { getNavColor, NAV_ICON_MAP } from './nav-icons'

const MAIN_GROUPS: NavItem['group'][] = ['main', 'finance', 'productivity', 'insights']

export function MobileDrawer() {
  const { pathname } = useLocation()
  const open = useUiStore((s) => s.mobileMenuOpen)
  const setOpen = useUiStore((s) => s.setMobileMenuOpen)

  const financeSubItems = NAV_ITEMS.filter((item) => item.subGroup === 'finance-more')
  const isFinanceSubActive = financeSubItems.some((item) =>
    pathname.startsWith(item.path),
  )
  const [financeSubOpen, setFinanceSubOpen] = useState(isFinanceSubActive)

  const settingsItem = NAV_ITEMS.find((item) => item.id === 'settings')
  const SettingsIcon = settingsItem ? NAV_ICON_MAP[settingsItem.id] : null
  const settingsColor = getNavColor('settings')

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-[2px] lg:hidden data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content className="fixed top-0 left-0 z-[60] flex h-dvh max-h-dvh w-[280px] max-w-[85vw] flex-col overflow-hidden border-r border-border bg-sidebar shadow-xl lg:hidden data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left duration-200">
          {/* Drawer Header */}
          <div className="flex h-14 shrink-0 items-center justify-between border-b border-sidebar-border px-4">
            <div className="flex items-center gap-2.5">
              <div className="flex size-8 items-center justify-center rounded-xl bg-primary text-primary-foreground">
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
              <div className="leading-tight">
                <DialogPrimitive.Title className="text-sm font-bold tracking-tight text-foreground">
                  {APP_NAME}
                </DialogPrimitive.Title>
                <DialogPrimitive.Description className="text-[11px] text-muted-foreground">
                  {APP_TAGLINE}
                </DialogPrimitive.Description>
              </div>
            </div>

            <DialogPrimitive.Close
              aria-label="Tutup menu"
              className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
            >
              <X className="size-4" />
            </DialogPrimitive.Close>
          </div>

          {/* Scrollable Main Navigation */}
          <nav
            aria-label="Navigasi mobile"
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-2.5 space-y-3"
          >
            {MAIN_GROUPS.map((groupKey) => {
              const primaryItems = NAV_ITEMS.filter(
                (item) => item.group === groupKey && !item.subGroup,
              )
              if (primaryItems.length === 0) return null

              const hasFinanceSub = groupKey === 'finance' && financeSubItems.length > 0

              return (
                <div key={groupKey}>
                  {groupKey !== 'main' && (
                    <div className="mb-1 px-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/75">
                      {NAV_GROUPS[groupKey]}
                    </div>
                  )}
                  <ul className="space-y-0.5">
                    {primaryItems.map((item) => {
                      const Icon = NAV_ICON_MAP[item.id]
                      const color = getNavColor(item.id)
                      return (
                        <li key={item.id}>
                          <NavLink
                            to={item.path}
                            end={item.path === '/'}
                            onClick={() => setOpen(false)}
                            className={({ isActive }) =>
                              cn(
                                'flex min-h-[40px] items-center gap-2.5 rounded-xl px-2 py-1.5 text-[13px] font-medium transition-colors',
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
                                      'flex size-7 shrink-0 items-center justify-center rounded-lg',
                                      isActive
                                        ? color.activeBg
                                        : cn(color.badgeBg, color.iconColor),
                                    )}
                                  >
                                    <Icon className="size-3.5" />
                                  </span>
                                )}
                                <span className="truncate">{item.label}</span>
                              </>
                            )}
                          </NavLink>
                        </li>
                      )
                    })}

                    {/* Collapsible Finance Sub-menu */}
                    {hasFinanceSub && (
                      <li>
                        <button
                          type="button"
                          onClick={() => setFinanceSubOpen((prev) => !prev)}
                          aria-expanded={financeSubOpen}
                          aria-controls="mobile-finance-submenu"
                          className={cn(
                            'flex min-h-[40px] w-full items-center justify-between gap-2 rounded-xl px-2 py-1.5 text-[13px] font-medium transition-colors cursor-pointer',
                            isFinanceSubActive && !financeSubOpen
                              ? 'bg-sidebar-accent text-sidebar-accent-foreground font-semibold'
                              : 'text-sidebar-foreground hover:bg-muted/60 hover:text-foreground',
                          )}
                        >
                          <span className="flex min-w-0 items-center gap-2.5">
                            <span
                              className={cn(
                                'flex size-7 shrink-0 items-center justify-center rounded-lg',
                                isFinanceSubActive
                                  ? 'bg-violet-600 text-white'
                                  : 'bg-violet-500/12 text-violet-600 dark:bg-violet-400/15 dark:text-violet-400',
                              )}
                            >
                              <FolderKanban className="size-3.5" />
                            </span>
                            <span className="truncate">Lainnya</span>
                          </span>
                          <span className="flex shrink-0 items-center gap-1.5">
                            <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground num-tabular">
                              {financeSubItems.length}
                            </span>
                            <ChevronDown
                              className={cn(
                                'size-3.5 text-muted-foreground transition-transform duration-200',
                                financeSubOpen && 'rotate-180',
                              )}
                            />
                          </span>
                        </button>

                        {financeSubOpen && (
                          <ul
                            id="mobile-finance-submenu"
                            className="mt-1 ml-5 space-y-0.5 border-l border-border/80 pl-2.5"
                          >
                            {financeSubItems.map((sub) => {
                              const SubIcon = NAV_ICON_MAP[sub.id]
                              const subColor = getNavColor(sub.id)
                              return (
                                <li key={sub.id}>
                                  <NavLink
                                    to={sub.path}
                                    onClick={() => setOpen(false)}
                                    className={({ isActive }) =>
                                      cn(
                                        'flex min-h-[38px] items-center gap-2 rounded-xl px-2 py-1 text-xs font-medium transition-colors',
                                        isActive
                                          ? 'bg-sidebar-accent text-sidebar-accent-foreground font-semibold'
                                          : 'text-sidebar-foreground hover:bg-muted/60 hover:text-foreground',
                                      )
                                    }
                                  >
                                    {({ isActive }) => (
                                      <>
                                        {SubIcon && (
                                          <span
                                            className={cn(
                                              'flex size-6 shrink-0 items-center justify-center rounded-lg',
                                              isActive
                                                ? subColor.activeBg
                                                : cn(subColor.badgeBg, subColor.iconColor),
                                            )}
                                          >
                                            <SubIcon className="size-3" />
                                          </span>
                                        )}
                                        <span className="truncate">{sub.label}</span>
                                      </>
                                    )}
                                  </NavLink>
                                </li>
                              )
                            })}
                          </ul>
                        )}
                      </li>
                    )}
                  </ul>
                </div>
              )
            })}
          </nav>

          {/* Pinned Settings Footer (always immediately visible on Mobile!) */}
          {settingsItem && (
            <div className="shrink-0 border-t border-sidebar-border bg-sidebar px-3 pt-2.5 pb-[max(0.85rem,env(safe-area-inset-bottom))]">
              <NavLink
                to={settingsItem.path}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'flex min-h-[42px] items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-[13px] font-medium transition-colors',
                    isActive
                      ? 'bg-sidebar-accent text-sidebar-accent-foreground font-semibold'
                      : 'text-sidebar-foreground hover:bg-muted/60 hover:text-foreground',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {SettingsIcon && (
                      <span
                        className={cn(
                          'flex size-7 shrink-0 items-center justify-center rounded-lg',
                          isActive
                            ? settingsColor.activeBg
                            : cn(settingsColor.badgeBg, settingsColor.iconColor),
                        )}
                      >
                        <SettingsIcon className="size-3.5" />
                      </span>
                    )}
                    <span>{settingsItem.label}</span>
                  </>
                )}
              </NavLink>
            </div>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}
