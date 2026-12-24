import * as DialogPrimitive from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { APP_NAME, APP_TAGLINE, NAV_GROUPS, NAV_ITEMS, type NavItem } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { useUiStore } from '@/store/ui.store'
import { getNavColor, NAV_ICON_MAP } from './nav-icons'

const GROUP_ORDER: NavItem['group'][] = ['main', 'finance', 'productivity', 'insights', 'system']

export function MobileDrawer() {
  const open = useUiStore((s) => s.mobileMenuOpen)
  const setOpen = useUiStore((s) => s.setMobileMenuOpen)

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] lg:hidden data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content className="fixed inset-y-0 left-0 z-50 flex w-[280px] max-w-[85vw] flex-col border-r border-border bg-sidebar shadow-xl lg:hidden data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left duration-200">
          <div className="flex h-15 items-center justify-between border-b border-sidebar-border px-4">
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

            <DialogPrimitive.Close className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer">
              <X className="size-4" />
              <span className="sr-only">Tutup menu</span>
            </DialogPrimitive.Close>
          </div>

          <nav className="flex-1 overflow-y-auto p-3 space-y-5">
            {GROUP_ORDER.map((groupKey) => {
              const items = NAV_ITEMS.filter((item) => item.group === groupKey)
              if (items.length === 0) return null

              return (
                <div key={groupKey}>
                  {groupKey !== 'main' && (
                    <div className="mb-1.5 px-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/70">
                      {NAV_GROUPS[groupKey]}
                    </div>
                  )}
                  <ul className="space-y-1">
                    {items.map((item) => {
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
                                'flex h-10 items-center gap-2.5 rounded-xl px-2 text-sm font-medium transition-colors',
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
                                <span>{item.label}</span>
                              </>
                            )}
                          </NavLink>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              )
            })}
          </nav>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}
