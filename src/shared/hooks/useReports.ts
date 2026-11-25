import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/core/database'

export type ReportPeriod = 'day' | 'week' | 'month' | 'year'

export interface ReportSummary {
  revenue: number
  expenses: number
  profit: number
  salesCount: number
  averageBasket: number
  cashIn: number
  creditSales: number
  topProducts: Array<{ name: string; quantity: number; revenue: number }>
}

function getPeriodRange(period: ReportPeriod, reference = new Date()): { start: string; end: string; label: string } {
  const end = new Date(reference)
  const start = new Date(reference)

  switch (period) {
    case 'day':
      start.setHours(0, 0, 0, 0)
      end.setHours(23, 59, 59, 999)
      return {
        start: start.toISOString(),
        end: end.toISOString(),
        label: reference.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
      }
    case 'week': {
      const day = start.getDay()
      const diff = day === 0 ? -6 : 1 - day
      start.setDate(start.getDate() + diff)
      start.setHours(0, 0, 0, 0)
      end.setHours(23, 59, 59, 999)
      return {
        start: start.toISOString(),
        end: end.toISOString(),
        label: `Semaine du ${start.toLocaleDateString('fr-FR')} au ${end.toLocaleDateString('fr-FR')}`,
      }
    }
    case 'month':
      start.setDate(1)
      start.setHours(0, 0, 0, 0)
      end.setHours(23, 59, 59, 999)
      return {
        start: start.toISOString(),
        end: end.toISOString(),
        label: reference.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }),
      }
    case 'year':
      start.setMonth(0, 1)
      start.setHours(0, 0, 0, 0)
      end.setHours(23, 59, 59, 999)
      return {
        start: start.toISOString(),
        end: end.toISOString(),
        label: reference.getFullYear().toString(),
      }
  }
}

export function useReports(period: ReportPeriod, reference = new Date()) {
  const range = getPeriodRange(period, reference)

  const data = useLiveQuery(async () => {
    const allSales = await db.sales.toArray()
    const allExpenses = await db.expenses.toArray()
    const allProducts = await db.products.toArray()
    const allSaleItems = await db.saleItems.toArray()

    const sales = allSales.filter((s) => s.createdAt >= range.start && s.createdAt <= range.end)
    const expenses = allExpenses.filter((e) => e.date >= range.start && e.date <= range.end)

    const cashSales = sales.filter((s) => !s.isCredit)
    const creditSales = sales.filter((s) => s.isCredit)

    const revenue = cashSales.reduce((sum, s) => sum + s.total, 0)
    const expensesTotal = expenses.reduce((sum, e) => sum + e.amount, 0)

    const productMap = new Map(allProducts.map((p) => [p.id, p]))
    const saleIds = new Set(sales.map((s) => s.id))
    const items = allSaleItems.filter((item) => saleIds.has(item.saleId))
    const costOfGoods = items.reduce((sum, item) => {
      const product = productMap.get(item.productId)
      return sum + (product ? product.purchasePrice * item.quantity : 0)
    }, 0)

    const profit = revenue - costOfGoods - expensesTotal
    const salesCount = sales.length
    const averageBasket = salesCount > 0 ? revenue / cashSales.length || 0 : 0
    const cashIn = cashSales.reduce((sum, s) => sum + s.total, 0)
    const creditTotal = creditSales.reduce((sum, s) => sum + s.total, 0)

    const productSales = new Map<string, { name: string; quantity: number; revenue: number }>()
    for (const item of items) {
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
    const topProducts = Array.from(productSales.values())
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 10)

    const summary: ReportSummary = {
      revenue,
      expenses: expensesTotal,
      profit,
      salesCount,
      averageBasket,
      cashIn,
      creditSales: creditTotal,
      topProducts,
    }

    return { summary, sales, expenses, products: allProducts, range }
  }, [period, reference.getTime()])

  return {
    data: data ?? null,
    isLoading: data === undefined,
  }
}