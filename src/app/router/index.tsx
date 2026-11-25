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

export const router = createBrowserRouter([
  {
    path: '/',
    element: (
      <SubscriptionGuard>
        <AppLayout />
      </SubscriptionGuard>
    ),
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'products', element: <ProductsPage /> },
      { path: 'categories', element: <CategoriesPage /> },
      { path: 'inventory', element: <InventoryPage /> },
      { path: 'sales', element: <SalesPage /> },
      { path: 'cash-register', element: <CashRegisterPage /> },
      { path: 'customers', element: <CustomersPage /> },
      { path: 'expenses', element: <ExpensesPage /> },
      { path: 'reports', element: <ReportsPage /> },
      { path: 'settings', element: <SettingsPage /> },
      { path: 'subscription', element: <SubscriptionPage /> },
      { path: 'cash-sessions', element: <CashSessionsPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])