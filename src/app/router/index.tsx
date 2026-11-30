import { createBrowserRouter } from 'react-router-dom'
import { AppLayout } from '@/app/layouts/AppLayout'
import { DashboardPage } from '@/modules/dashboard/pages/DashboardPage'
import { ProductsPage } from '@/modules/products/pages/ProductsPage'
import { CategoriesPage } from '@/modules/categories/pages/CategoriesPage'
import { InventoryPage } from '@/modules/inventory/pages/InventoryPage'
import { SalesPage } from '@/modules/sales/pages/SalesPage'
import { CashRegisterPage } from '@/modules/cash-register/pages/CashRegisterPage'
import { CustomersPage } from '@/modules/customers/pages/CustomersPage'
import { ExpensesPage } from '@/modules/expenses/pages/ExpensesPage'
import { ReportsPage } from '@/modules/reports/pages/ReportsPage'
import { SettingsPage } from '@/modules/settings/pages/SettingsPage'
import { NotFoundPage } from '@/app/pages/NotFoundPage'
import { CashSessionsPage } from '@/modules/cash-sessions/pages/CashSessionsPage'
import { SubscriptionPage } from '@/modules/settings/pages/SubscriptionPage'
import { SubscriptionGuard } from '@/app/components/SubscriptionGuard'
import { PinGate } from '@/app/components/PinGate'
import { AuthGuard } from '@/app/components/AuthGuard'
import { LoginPage } from '@/app/pages/LoginPage'
import { StockMovementsPage } from '@/modules/inventory/pages/StockMovementsPage'

export const router = createBrowserRouter([
  // Route publique : login
  {
    path: '/login',
    element: <LoginPage />,
  },

  // Routes protégées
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
      { index: true, element: <DashboardPage /> },
      { path: 'cash-register', element: <CashRegisterPage /> },
      { path: 'products', element: <ProductsPage /> },
      { path: 'sales', element: <SalesPage /> },
      { path: 'customers', element: <CustomersPage /> },

      // 🔒 Routes protégées par PIN
      {
        path: 'categories',
        element: (
          <PinGate>
            <CategoriesPage />
          </PinGate>
        ),
      },
      {
        path: 'inventory',
        element: (
          <PinGate>
            <InventoryPage />
          </PinGate>
        ),
      },
      {
        path: 'stock-movements',
        element: (
          <PinGate>
            <StockMovementsPage />
          </PinGate>
        ),
      },
      {
        path: 'expenses',
        element: (
          <PinGate>
            <ExpensesPage />
          </PinGate>
        ),
      },
      {
        path: 'reports',
        element: (
          <PinGate>
            <ReportsPage />
          </PinGate>
        ),
      },
      {
        path: 'settings',
        element: (
          <PinGate>
            <SettingsPage />
          </PinGate>
        ),
      },
      {
        path: 'subscription',
        element: (
          <PinGate>
            <SubscriptionPage />
          </PinGate>
        ),
      },
      {
        path: 'cash-sessions',
        element: (
          <PinGate>
            <CashSessionsPage />
          </PinGate>
        ),
      },

      // 404
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])