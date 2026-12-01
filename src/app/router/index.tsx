import { lazy, Suspense, type ReactNode } from 'react'
import { createBrowserRouter } from 'react-router-dom'
import { AppLayout } from '@/app/layouts/AppLayout'
import { NotFoundPage } from '@/app/pages/NotFoundPage'
import { LoginPage } from '@/app/pages/LoginPage'
import { AuthGuard } from '@/app/components/AuthGuard'
import { SubscriptionGuard } from '@/app/components/SubscriptionGuard'
import { PinGate } from '@/app/components/PinGate'
import { PageLoader } from '@/app/components/PageLoader'
import { RootLayout } from '../RootLayout'

// Lazy loading de toutes les pages
const DashboardPage = lazy(() =>
  import('@/modules/dashboard/pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
)
const ProductsPage = lazy(() =>
  import('@/modules/products/pages/ProductsPage').then((m) => ({ default: m.ProductsPage }))
)
const CategoriesPage = lazy(() =>
  import('@/modules/categories/pages/CategoriesPage').then((m) => ({ default: m.CategoriesPage }))
)
const InventoryPage = lazy(() =>
  import('@/modules/inventory/pages/InventoryPage').then((m) => ({ default: m.InventoryPage }))
)
const StockMovementsPage = lazy(() =>
  import('@/modules/inventory/pages/StockMovementsPage').then((m) => ({
    default: m.StockMovementsPage,
  }))
)
const SalesPage = lazy(() =>
  import('@/modules/sales/pages/SalesPage').then((m) => ({ default: m.SalesPage }))
)
const CashRegisterPage = lazy(() =>
  import('@/modules/cash-register/pages/CashRegisterPage').then((m) => ({
    default: m.CashRegisterPage,
  }))
)
const CustomersPage = lazy(() =>
  import('@/modules/customers/pages/CustomersPage').then((m) => ({ default: m.CustomersPage }))
)
const ExpensesPage = lazy(() =>
  import('@/modules/expenses/pages/ExpensesPage').then((m) => ({ default: m.ExpensesPage }))
)
const ReportsPage = lazy(() =>
  import('@/modules/reports/pages/ReportsPage').then((m) => ({ default: m.ReportsPage }))
)
const SettingsPage = lazy(() =>
  import('@/modules/settings/pages/SettingsPage').then((m) => ({ default: m.SettingsPage }))
)
const SubscriptionPage = lazy(() =>
  import('@/modules/settings/pages/SubscriptionPage').then((m) => ({
    default: m.SubscriptionPage,
  }))
)
const CashSessionsPage = lazy(() =>
  import('@/modules/cash-sessions/pages/CashSessionsPage').then((m) => ({
    default: m.CashSessionsPage,
  }))
)

function withSuspense(component: ReactNode) {
  return <Suspense fallback={<PageLoader />}>{component}</Suspense>
}
 

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      {
        path: '/login',
        element: <LoginPage />,
      },
      {
        path: '/',
        element: (
          <AuthGuard>
            <SubscriptionGuard>
              <AppLayout />
            </SubscriptionGuard>
          </AuthGuard>
        ),
        children: [
          // 🔓 Routes libres
          { index: true, element: withSuspense(<DashboardPage />) },
          { path: 'cash-register', element: withSuspense(<CashRegisterPage />) },
          { path: 'products', element: withSuspense(<ProductsPage />) },
          { path: 'sales', element: withSuspense(<SalesPage />) },
          { path: 'customers', element: withSuspense(<CustomersPage />) },

          // 🔒 Routes protégées par PIN
          {
            path: 'categories',
            element: <PinGate>{withSuspense(<CategoriesPage />)}</PinGate>,
          },
          {
            path: 'inventory',
            element: <PinGate>{withSuspense(<InventoryPage />)}</PinGate>,
          },
          {
            path: 'stock-movements',
            element: <PinGate>{withSuspense(<StockMovementsPage />)}</PinGate>,
          },
          {
            path: 'expenses',
            element: <PinGate>{withSuspense(<ExpensesPage />)}</PinGate>,
          },
          {
            path: 'reports',
            element: <PinGate>{withSuspense(<ReportsPage />)}</PinGate>,
          },
          {
            path: 'settings',
            element: <PinGate>{withSuspense(<SettingsPage />)}</PinGate>,
          },
          {
            path: 'subscription',
            element: <PinGate>{withSuspense(<SubscriptionPage />)}</PinGate>,
          },
          {
            path: 'cash-sessions',
            element: <PinGate>{withSuspense(<CashSessionsPage />)}</PinGate>,
          },

          // 404
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
])