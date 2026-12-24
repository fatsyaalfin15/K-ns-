import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { APP_NAME, NAV_ITEMS } from '@/lib/constants'

function resolveRouteLabel(pathname: string): string {
  if (pathname === '/login') return 'Masuk Akun'
  if (pathname === '/register') return 'Daftar Akun Baru'

  const found = NAV_ITEMS.find((item) =>
    item.path === '/' ? pathname === '/' : pathname.startsWith(item.path),
  )
  return found?.label ?? 'Dashboard'
}

export function RouteAnnouncer() {
  const { pathname } = useLocation()
  const [announcement, setAnnouncement] = useState('')

  useEffect(() => {
    const label = resolveRouteLabel(pathname)
    document.title = `${label} — ${APP_NAME}`

    const timer = window.setTimeout(() => {
      setAnnouncement(`Halaman ${label} dibuka`)
    }, 60)
    return () => window.clearTimeout(timer)
  }, [pathname])

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="sr-only"
    >
      {announcement}
    </div>
  )
}
