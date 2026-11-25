import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/core/database'
import { expensesRepo } from '@/core/database/expenses'

export function useExpenses() {
  const expenses = useLiveQuery(
    () => db.expenses.orderBy('date').reverse().toArray(),
    []
  )

  return {
    expenses: expenses ?? [],
    isLoading: expenses === undefined,
    create: expensesRepo.create,
    update: expensesRepo.update,
    remove: expensesRepo.remove,
  }
}