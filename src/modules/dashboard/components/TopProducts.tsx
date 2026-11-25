import { Trophy } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card'
import type { DashboardStats } from '@/shared/hooks/useDashboardStats'

interface TopProductsProps {
  products: DashboardStats['topProducts']
}

export function TopProducts({ products }: TopProductsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Trophy className="h-5 w-5 text-yellow-500" />
          Top 5 produits vendus
        </CardTitle>
      </CardHeader>
      <CardContent>
        {products.length === 0 ? (
          <p className="text-sm text-slate-500">Aucune vente enregistrée.</p>
        ) : (
          <ul className="space-y-2">
            {products.map((p, index) => (
              <li key={p.productId} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-xs font-medium text-slate-700">
                    {index + 1}
                  </span>
                  <span className="text-sm font-medium text-slate-900">{p.name}</span>
                </div>
                <span className="text-sm text-slate-600">
                  {p.quantity} vendu{p.quantity > 1 ? 's' : ''} · {p.revenue.toLocaleString('fr-FR')} FC
                </span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}