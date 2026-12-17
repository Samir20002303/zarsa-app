import { useState } from 'react'
import { useDashboardStats, type DashboardPeriod } from '@/shared/hooks/useDashboardStats'
import { StatCards } from '../components/StatCards'
import { TopProducts } from '../components/TopProducts'
import { StockAlerts } from '../components/StockAlerts'
import { SalesChart } from '../components/SalesChart'
import { QuantityChart } from '../components/QuantityChart'

const PERIODS: { value: DashboardPeriod; label: string }[] = [
  { value: 'today', label: "Aujourd'hui" },
  { value: '7days', label: '7 jours' },
  { value: '30days', label: '30 jours' },
  { value: 'all', label: 'Tout' },
]

export function DashboardPage() {
  const [period, setPeriod] = useState<DashboardPeriod>('today')
  const { stats, isLoading } = useDashboardStats(period)

  if (isLoading || !stats) {
    return <div className="p-6 text-slate-500">Chargement...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Tableau de bord</h1>
          <p className="mt-2 text-slate-600">
            Vue d'ensemble — {stats.periodLabel}
          </p>
        </div>

        {/* ✅ Filtres de période */}
        <div className="flex rounded-md border border-slate-300 bg-white">
          {PERIODS.map((p) => (
            <button
              key={p.value}
              onClick={() => setPeriod(p.value)}
              className={`px-3 py-2 text-xs font-medium transition-colors sm:px-4 sm:text-sm ${
                period === p.value
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-700 hover:bg-slate-50'
              } ${p.value === 'today' ? 'rounded-l-md' : ''} ${
                p.value === 'all' ? 'rounded-r-md' : ''
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <StatCards stats={stats} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <TopProducts products={stats.topProducts} />
        <StockAlerts alerts={stats.stockAlerts} />
      </div>

      <SalesChart
        data={stats.chartData}
        title={`Chiffre d'affaires (FC) — ${stats.periodLabel}`}
      />
      <QuantityChart
        data={stats.chartData}
        title={`Quantités vendues (unités) — ${stats.periodLabel}`}
      />
    </div>
  )
}