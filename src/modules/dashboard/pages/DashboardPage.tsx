import { useDashboardStats } from '@/shared/hooks/useDashboardStats'
import { StatCards } from '../components/StatCards'
import { TopProducts } from '../components/TopProducts'
import { StockAlerts } from '../components/StockAlerts'
import { SalesChart } from '../components/SalesChart'

export function DashboardPage() {
  const { stats, isLoading } = useDashboardStats()

  if (isLoading || !stats) {
    return <div className="p-6 text-slate-500">Chargement...</div>
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Tableau de bord</h1>
        <p className="mt-2 text-slate-600">
          Vue d'ensemble de votre commerce.
        </p>
      </div>

      <StatCards stats={stats} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <TopProducts products={stats.topProducts} />
        <StockAlerts alerts={stats.stockAlerts} />
      </div>

      <SalesChart data={stats.salesByDay} />
    </div>
  )
}