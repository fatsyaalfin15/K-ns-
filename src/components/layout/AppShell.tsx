import { Outlet } from 'react-router-dom'
import { OnboardingTour } from '@/components/shared/OnboardingTour'
import { CommandMenu } from './CommandMenu'
import { MobileBottomNav } from './MobileBottomNav'
import { MobileDrawer } from './MobileDrawer'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'

export function AppShell() {
  return (
    <div className="flex min-h-dvh w-full bg-background text-foreground">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />

        <main className="flex-1 px-4 pt-5 pb-24 lg:px-6 lg:py-6">
          <div className="mx-auto w-full max-w-[1280px]">
            <Outlet />
          </div>
        </main>
      </div>

      <MobileBottomNav />
      <MobileDrawer />
      <CommandMenu />
      <OnboardingTour />
    </div>
  )
}
