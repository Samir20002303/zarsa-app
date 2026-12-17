import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  Bar,
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card'
import type { ChartDataPoint } from '@/shared/hooks/useDashboardStats'

interface QuantityChartProps {
  data: ChartDataPoint[]
  title: string
}

export function QuantityChart({ data, title }: QuantityChartProps) {
  const isEmpty = data.every((d) => d.quantity === 0)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">📦 {title}</CardTitle>
      </CardHeader>
      <CardContent>
        {isEmpty ? (
          <div className="flex h-64 items-center justify-center text-sm text-slate-500">
            Aucun produit vendu sur cette période.
          </div>
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11 }}
                  stroke="#64748b"
                  interval="preserveStartEnd"
                />
                <YAxis tick={{ fontSize: 12 }} stroke="#64748b" />
                <Tooltip
                  formatter={(value) => [`${value} unités`, 'Quantité']}
                  contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0' }}
                />
                <Line
                  type="monotone"
                  dataKey="quantity"
                  stroke="#8b5cf6"
                  strokeWidth={2}
                  dot={{ r: 3, fill: '#8b5cf6' }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
              <Bar dataKey="quantity" fill="#f59e0b" radius={[4, 4, 0, 0]} />
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  )
}