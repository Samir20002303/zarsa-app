import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/core/database'

export function useCashFlow() {
  const data = useLiveQuery(async () => {
    const sales = await db.sales.toArray()
    const expenses = await db.expenses.toArray()

    // Encaissements : ventes en espèces uniquement (pas les crédits)
    const cashSales = sales
      .filter((s) => s.paymentMethod === 'cash' && !s.isCredit)
      .reduce((sum, s) => sum + s.total, 0)

    // Sorties : dépenses en espèces uniquement
    const cashExpenses = expenses
      .filter((e) => e.paymentMethod === 'cash')
      .reduce((sum, e) => sum + e.amount, 0)

    return {
      cashSales,
      cashExpenses,
      balance: cashSales - cashExpenses,
      salesCount: sales.length,
      expensesCount: expenses.length,
    }
  }, [])

  return {
    cashSales: data?.cashSales ?? 0,
    cashExpenses: data?.cashExpenses ?? 0,
    balance: data?.balance ?? 0,
    salesCount: data?.salesCount ?? 0,
    expensesCount: data?.expensesCount ?? 0,
    isLoading: data === undefined,
  }
}