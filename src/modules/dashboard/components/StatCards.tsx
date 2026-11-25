import { TrendingUp, TrendingDown, ShoppingCart } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card'
import type { DashboardStats } from '@/shared/hooks/useDashboardStats'

interface StatCardsProps {
  stats: DashboardStats
}

export function StatCards({ stats }: StatCardsProps) {
  const cards = [
    {
      title: "Chiffre d'affaires",
      value: stats.totalRevenue.toLocaleString('fr-FR') + ' FC',
      icon: TrendingUp,
      color: 'text-green-600',
      bg: 'bg-green-50',
    },
    {
      title: 'Bénéfices estimés',
      value: stats.estimatedProfit.toLocaleString('fr-FR') + ' FC',
      icon: TrendingUp,
      color: stats.estimatedProfit >= 0 ? 'text-blue-600' : 'text-red-600',
      bg: stats.estimatedProfit >= 0 ? 'bg-blue-50' : 'bg-red-50',
    },
    {
      title: 'Dépenses',
      value: stats.totalExpenses.toLocaleString('fr-FR') + ' FC',
      icon: TrendingDown,
      color: 'text-red-600',
      bg: 'bg-red-50',
    },
    {
      title: 'Ventes',
      value: stats.salesCount.toString(),
      icon: ShoppingCart,
      color: 'text-purple-600',
      bg: 'bg-purple-50',
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon
        return (
          <Card key={card.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">
                {card.title}
              </CardTitle>
              <div className={`rounded-full p-2 ${card.bg}`}>
                <Icon className={`h-4 w-4 ${card.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${card.color}`}>{card.value}</div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}