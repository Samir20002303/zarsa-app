import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/core/database'
import type { Sale } from '@/shared/types'

export type DashboardPeriod = 'today' | '7days' | '30days' | 'all'

export interface ChartDataPoint {
  label: string
  revenue: number
  salesCount: number
  quantity: number
}

export interface DashboardStats {
  totalRevenue: number
  totalExpenses: number
  estimatedProfit: number
  salesCount: number
  topProducts: Array<{ productId: string; name: string; quantity: number; revenue: number }>
  stockAlerts: Array<{ id: string; name: string; stockQuantity: number; alertThreshold: number; unit: string }>
  chartData: ChartDataPoint[]
  chartTitle: string
  periodLabel: string
}


const PERIOD_LABELS: Record<DashboardPeriod, string> = {
  today: "Aujourd'hui",
  '7days': '7 derniers jours',
  '30days': '30 derniers jours',
  all: 'Tout le temps',
}


/**
 * Construit les données du graphique selon la période.
 * - today     → une barre par heure (0h → 23h)
 * - 7days     → une barre par jour (7 derniers jours)
 * - 30days    → une barre par jour (30 derniers jours)
 * - all       → une barre par mois
 */
function buildChartData(
  period: DashboardPeriod,
  filteredSales: Sale[]
): { chartData: ChartDataPoint[]; chartTitle: string } {
  if (period === 'today') {
    const hourlyMap = new Map<number, { revenue: number; count: number }>()
    const hourlyQuantity = new Map<number, number>()
    for (let h = 0; h < 24; h++) {
      hourlyMap.set(h, { revenue: 0, count: 0 })
      hourlyQuantity.set(h, 0)
    }
    for (const s of filteredSales) {
      if (s.isCredit) continue
      const hour = new Date(s.createdAt).getHours()
      const entry = hourlyMap.get(hour)!
      entry.revenue += s.total
      entry.count += 1
      hourlyQuantity.set(
        hour,
        (hourlyQuantity.get(hour) ?? 0) +
          s.items.reduce((sum, i) => sum + i.quantityInBaseUnit, 0)
      )
    }
    return {
      chartTitle: "Ventes par heure (aujourd'hui)",
      chartData: Array.from(hourlyMap.entries()).map(([hour, { revenue, count }]) => ({
        label: `${hour.toString().padStart(2, '0')}h`,
        revenue,
        salesCount: count,
        quantity: hourlyQuantity.get(hour) ?? 0,
      })),
    }
  }

  if (period === '7days' || period === '30days') {
    const daysCount = period === '7days' ? 7 : 30
    const dayMap = new Map<string, { revenue: number; count: number }>()
    const dayQuantity = new Map<string, number>()
    const today = new Date()
    for (let i = daysCount - 1; i >= 0; i--) {
      const d = new Date(today)
      d.setDate(d.getDate() - i)
      const dateStr = d.toISOString().slice(0, 10)
      dayMap.set(dateStr, { revenue: 0, count: 0 })
      dayQuantity.set(dateStr, 0)
    }
    for (const s of filteredSales) {
      if (s.isCredit) continue
      const dateStr = s.createdAt.slice(0, 10)
      const entry = dayMap.get(dateStr)
      if (entry) {
        entry.revenue += s.total
        entry.count += 1
        dayQuantity.set(
          dateStr,
          (dayQuantity.get(dateStr) ?? 0) +
            s.items.reduce((sum, i) => sum + i.quantityInBaseUnit, 0)
        )
      }
    }
    return {
      chartTitle: `Ventes des ${daysCount} derniers jours`,
      chartData: Array.from(dayMap.entries()).map(([date, { revenue, count }]) => ({
        label: new Date(date).toLocaleDateString('fr-FR', {
          day: '2-digit',
          month: '2-digit',
        }),
        revenue,
        salesCount: count,
        quantity: dayQuantity.get(date) ?? 0,
      })),
    }
  }

  // period === 'all' → ventes par mois
  const monthMap = new Map<string, { revenue: number; count: number }>()
  const monthQuantity = new Map<string, number>()
  for (const s of filteredSales) {
    if (s.isCredit) continue
    const monthStr = s.createdAt.slice(0, 7)
    const entry = monthMap.get(monthStr) ?? { revenue: 0, count: 0 }
    entry.revenue += s.total
    entry.count += 1
    monthMap.set(monthStr, entry)
    monthQuantity.set(
      monthStr,
      (monthQuantity.get(monthStr) ?? 0) +
        s.items.reduce((sum, i) => sum + i.quantityInBaseUnit, 0)
    )
  }
  return {
    chartTitle: 'Ventes par mois',
    chartData: Array.from(monthMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, { revenue, count }]) => ({
        label: new Date(month + '-01').toLocaleDateString('fr-FR', {
          month: 'short',
          year: '2-digit',
        }),
        revenue,
        salesCount: count,
        quantity: monthQuantity.get(month) ?? 0,
      })),
  }
}

export function useDashboardStats(period: DashboardPeriod = '7days') {
  const data = useLiveQuery(async () => {
    const sales = await db.sales.toArray()
    const activeSales = sales.filter((s) => s.status !== 'cancelled')
    const expenses = await db.expenses.toArray()
    const products = await db.products.toArray()
    const saleItems = await db.saleItems.toArray()

    // === Calcul de la date de début selon la période ===
    const now = new Date()
    let startTime: number | null = null

    if (period === 'today') {
      const startOfDay = new Date(now)
      startOfDay.setHours(0, 0, 0, 0)
      startTime = startOfDay.getTime()
    } else if (period === '7days') {
      startTime = now.getTime() - 7 * 24 * 60 * 60 * 1000
    } else if (period === '30days') {
      startTime = now.getTime() - 30 * 24 * 60 * 60 * 1000
    }
    // period === 'all' → startTime reste null (pas de filtre)

    // === Filtrer les ventes et dépenses selon la période ===
    const filteredSales =
      startTime === null
        ? activeSales
        : activeSales.filter((s) => new Date(s.createdAt).getTime() >= startTime!)

    const filteredExpenses =
      startTime === null
        ? expenses
        : expenses.filter((e) => new Date(e.date).getTime() >= startTime!)

    // === Chiffre d'affaires (hors crédit) ===
    const totalRevenue = filteredSales
      .filter((s) => !s.isCredit)
      .reduce((sum, s) => sum + s.total, 0)

    // === Dépenses totales ===
    const totalExpenses = filteredExpenses.reduce((sum, e) => sum + e.amount, 0)

    // === Bénéfice estimé = CA - coût d'achat des produits vendus ===
    const productMap = new Map(products.map((p) => [p.id, p]))
    const saleIdsSet = new Set(filteredSales.map((s) => s.id))
    const filteredSaleItems = saleItems.filter((item) => saleIdsSet.has(item.saleId))

    const costOfGoods = filteredSaleItems.reduce((sum, item) => {
      const product = productMap.get(item.productId)
      if (!product) return sum
      if (item.quantityInBaseUnit == null ){
        console.warn('SaleItem ${item.id} sans quantityInBaseUnit', item)
        return sum
      } 
      return sum + product.purchasePrice * item.quantityInBaseUnit 
    }, 0)
    const estimatedProfit = totalRevenue - costOfGoods

    // === Nombre de ventes ===
    const salesCount = filteredSales.length

    // === Top 5 produits (sur la période) ===
    const productSales = new Map<string, { name: string; quantity: number; revenue: number }>()
    for (const item of filteredSaleItems) {
      const existing = productSales.get(item.productId)
      if (existing) {
        existing.quantity += item.quantity
        existing.revenue += item.subtotal
      } else {
        productSales.set(item.productId, {
          name: item.productName,
          quantity: item.quantity,
          revenue: item.subtotal,
        })
      }
    }
    const topProducts = Array.from(productSales.entries())
      .map(([productId, data]) => ({ productId, ...data }))
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5)

    // === Alertes stock (toujours basé sur le stock actuel) ===
    const stockAlerts = products
      .filter((p) => p.isActive && p.stockQuantity <= p.alertThreshold)
      .map((p) => ({
        id: p.id,
        name: p.name,
        stockQuantity: p.stockQuantity,
        alertThreshold: p.alertThreshold,
        unit: p.unit,
      }))
      .sort((a, b) => a.stockQuantity - b.stockQuantity)

    // === Graphique adaptatif selon la période ===
    const { chartData, chartTitle } = buildChartData(period, filteredSales)

    return {
      totalRevenue,
      totalExpenses,
      estimatedProfit,
      salesCount,
      topProducts,
      stockAlerts,
      chartData,
      chartTitle,
      periodLabel: PERIOD_LABELS[period],
    }
  }, [period])

  return {
    stats: data,
    isLoading: data === undefined,
  }
}