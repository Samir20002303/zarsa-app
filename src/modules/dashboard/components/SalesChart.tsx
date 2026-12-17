import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card'
import type { ChartDataPoint } from '@/shared/hooks/useDashboardStats'

interface SalesChartProps {
  data: ChartDataPoint[]
  title: string
}

export function SalesChart({ data, title }: SalesChartProps) {
  const isEmpty = data.every((d) => d.revenue === 0)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">💰{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {isEmpty ? (
          <div className="flex h-64 items-center justify-center text-sm text-slate-500">
            Aucune vente sur cette période.
          </div>
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11 }}
                  stroke="#64748b"
                  interval="preserveStartEnd"
                />
                <YAxis tick={{ fontSize: 12 }} stroke="#64748b" />
                <Tooltip
                  formatter={(value, name) => {
                    if (name === 'revenue') {
                      return [`${Number(value ?? 0).toLocaleString('fr-FR')} FC`, 'CA']
                    }
                    return [value, 'Ventes']
                  }}
                  contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0' }}
                />
                <Bar dataKey="revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  )
}