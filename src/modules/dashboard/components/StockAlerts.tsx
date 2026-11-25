import { AlertTriangle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card'
import type { DashboardStats } from '@/shared/hooks/useDashboardStats'

interface StockAlertsProps {
  alerts: DashboardStats['stockAlerts']
}

export function StockAlerts({ alerts }: StockAlertsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <AlertTriangle className="h-5 w-5 text-orange-500" />
          Alertes de stock
        </CardTitle>
      </CardHeader>
      <CardContent>
        {alerts.length === 0 ? (
          <p className="text-sm text-slate-500">Aucune alerte. Tous les stocks sont bons.</p>
        ) : (
          <ul className="space-y-2">
            {alerts.map((a) => (
              <li key={a.id} className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-900">{a.name}</span>
                <span
                  className={`text-sm font-medium ${
                    a.stockQuantity === 0 ? 'text-red-600' : 'text-orange-600'
                  }`}
                >
                  {a.stockQuantity === 0 ? 'Rupture' : `Stock: ${a.stockQuantity} ${a.unit}`}
                </span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}