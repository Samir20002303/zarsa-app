import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Package,
  Tags,
  Warehouse,
  History,
  ShoppingCart,
  Wallet,
  Users,
  Receipt,
  BarChart3,
  Settings,
  Store,
  CreditCard,
} from 'lucide-react'
import { cn } from '@/shared/lib/utils'

const navItems = [
  { to: '/', label: 'Tableau de bord', icon: LayoutDashboard },
  { to: '/cash-register', label: 'Caisse', icon: ShoppingCart },
  { to: '/cash-sessions', label: 'Clôture caisse', icon: Wallet },
  { to: '/products', label: 'Produits', icon: Package },
  { to: '/categories', label: 'Catégories', icon: Tags },
  { to: '/inventory', label: 'Stock', icon: Warehouse },
  { to: '/sales', label: 'Ventes', icon: Receipt },
  { to: '/customers', label: 'Clients', icon: Users },
  { to: '/expenses', label: 'Dépenses', icon: Wallet },
  { to: '/stock-movements', label: 'Mouvements', icon: History },
  { to: '/reports', label: 'Rapports', icon: BarChart3 },
  { to: '/settings', label: 'Paramètres', icon: Settings },
  { to: '/subscription', label: 'Abonnement', icon: CreditCard },
]

interface SidebarProps {
  isOpen: boolean
  onClose: () => void
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  // ✅ Fermer la sidebar au clic sur un lien SEULEMENT sur mobile
  function handleNavClick() {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      onClose()
    }
  }

  return (
    <>
      {/* Overlay mobile uniquement */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-slate-900 text-slate-100 transition-transform duration-200',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* En-tête sidebar */}
        <div className="flex h-14 items-center gap-3 border-b border-slate-800 px-4 lg:h-16 lg:px-6">
          <Store className="h-5 w-5 shrink-0 text-blue-400 lg:h-6 lg:w-6" />
          <div className="min-w-0">
            <h1 className="truncate text-sm font-bold">POS Gestion</h1>
            <p className="truncate text-xs text-slate-400">Version 1.0</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto p-3 lg:p-4">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={handleNavClick}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  )
                }
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            )
          })}
        </nav>
      </aside>
    </>
  )
}