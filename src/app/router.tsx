import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { DashboardPage } from '@/features/dashboard/DashboardPage'
import { ProtectedRoute, PublicOnlyRoute } from './auth-guards'
import {
  LazyAllocationsPage,
  LazyAnalyticsPage,
  LazyBillsPage,
  LazyBudgetsPage,
  LazyCalculatorsPage,
  LazyCalendarPage,
  LazyDebtsPage,
  LazyGoalsPage,
  LazyHabitsPage,
  LazyJournalPage,
  LazyLoginPage,
  LazyRegisterPage,
  LazyRouteBoundary,
  LazySettingsPage,
  LazyTasksPage,
  LazyTransactionsPage,
  LazyWishlistPage,
} from './lazy-routes'

export const router = createBrowserRouter([
  {
    element: <PublicOnlyRoute />,
    children: [
      {
        path: '/login',
        element: (
          <LazyRouteBoundary>
            <LazyLoginPage />
          </LazyRouteBoundary>
        ),
      },
      {
        path: '/register',
        element: (
          <LazyRouteBoundary>
            <LazyRegisterPage />
          </LazyRouteBoundary>
        ),
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: '/',
        element: <AppShell />,
        children: [
          {
            index: true,
            element: <DashboardPage />,
          },
          {
            path: 'finance/transactions',
            element: (
              <LazyRouteBoundary>
                <LazyTransactionsPage />
              </LazyRouteBoundary>
            ),
          },
          {
            path: 'finance/bills',
            element: (
              <LazyRouteBoundary>
                <LazyBillsPage />
              </LazyRouteBoundary>
            ),
          },
          {
            path: 'finance/allocations',
            element: (
              <LazyRouteBoundary>
                <LazyAllocationsPage />
              </LazyRouteBoundary>
            ),
          },
          {
            path: 'finance/budgets',
            element: (
              <LazyRouteBoundary>
                <LazyBudgetsPage />
              </LazyRouteBoundary>
            ),
          },
          {
            path: 'finance/wishlist',
            element: (
              <LazyRouteBoundary>
                <LazyWishlistPage />
              </LazyRouteBoundary>
            ),
          },
          {
            path: 'finance/goals',
            element: (
              <LazyRouteBoundary>
                <LazyGoalsPage />
              </LazyRouteBoundary>
            ),
          },
          {
            path: 'finance/debts',
            element: (
              <LazyRouteBoundary>
                <LazyDebtsPage />
              </LazyRouteBoundary>
            ),
          },
          {
            path: 'finance/calculators',
            element: (
              <LazyRouteBoundary>
                <LazyCalculatorsPage />
              </LazyRouteBoundary>
            ),
          },
          {
            path: 'productivity/tasks',
            element: (
              <LazyRouteBoundary>
                <LazyTasksPage />
              </LazyRouteBoundary>
            ),
          },
          {
            path: 'productivity/calendar',
            element: (
              <LazyRouteBoundary>
                <LazyCalendarPage />
              </LazyRouteBoundary>
            ),
          },
          {
            path: 'productivity/habits',
            element: (
              <LazyRouteBoundary>
                <LazyHabitsPage />
              </LazyRouteBoundary>
            ),
          },
          {
            path: 'productivity/journal',
            element: (
              <LazyRouteBoundary>
                <LazyJournalPage />
              </LazyRouteBoundary>
            ),
          },
          {
            path: 'analytics',
            element: (
              <LazyRouteBoundary>
                <LazyAnalyticsPage />
              </LazyRouteBoundary>
            ),
          },
          {
            path: 'settings',
            element: (
              <LazyRouteBoundary>
                <LazySettingsPage />
              </LazyRouteBoundary>
            ),
          },
          {
            path: '*',
            element: <Navigate to="/" replace />,
          },
        ],
      },
    ],
  },
])
