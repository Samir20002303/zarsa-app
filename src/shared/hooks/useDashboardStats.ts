import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/core/database'

export interface DashboardStats {
  totalRevenue: number
  totalExpenses: number
  estimatedProfit: number
  salesCount: number
  topProducts: Array<{ productId: string; name: string; quantity: number; revenue: number }>
  stockAlerts: Array<{ id: string; name: string; stockQuantity: number; alertThreshold: number; unit: string }>
  salesByDay: Array<{ date: string; revenue: number }>
}

export function useDashboardStats(days = 7) {
  const data = useLiveQuery(async () => {
    const sales = await db.sales.toArray()
    const expenses = await db.expenses.toArray()
    const products = await db.products.toArray()
    const saleItems = await db.saleItems.toArray()

    // Chiffre d'affaires (hors crédit)
    const totalRevenue = sales
      .filter((s) => !s.isCredit)
      .reduce((sum, s) => sum + s.total, 0)

    // Dépenses totales
    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0)

    // Bénéfice estimé = CA - prix d'achat des produits vendus
    const productMap = new Map(products.map((p) => [p.id, p]))
    const costOfGoods = saleItems.reduce((sum, item) => {
      const product = productMap.get(item.productId)
      if (!product) return sum
      return sum + product.purchasePrice * item.quantity
    }, 0)
    const estimatedProfit = totalRevenue - costOfGoods

    // Nombre de ventes
    const salesCount = sales.length

    // Top 5 produits vendus (par quantité)
    const productSales = new Map<string, { name: string; quantity: number; revenue: number }>()
    for (const item of saleItems) {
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

    // Alertes de stock (rupture ou stock ≤ seuil)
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

    // Ventes par jour (N derniers jours)
    const salesByDay: Array<{ date: string; revenue: number }> = []
    const today = new Date()
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(today)
      d.setDate(d.getDate() - i)
      const dateStr = d.toISOString().slice(0, 10)
      const dayRevenue = sales
        .filter((s) => !s.isCredit && s.createdAt.slice(0, 10) === dateStr)
        .reduce((sum, s) => sum + s.total, 0)
      salesByDay.push({ date: dateStr, revenue: dayRevenue })
    }

    return {
      totalRevenue,
      totalExpenses,
      estimatedProfit,
      salesCount,
      topProducts,
      stockAlerts,
      salesByDay,
    }
  }, [days])

  return {
    stats: data,
    isLoading: data === undefined,
  }
}