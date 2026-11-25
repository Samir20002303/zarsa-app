import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/core/database'
import { expenseCategoriesRepo } from '@/core/database/expenses'

export function useExpenseCategories() {
  const categories = useLiveQuery(() => db.expenseCategories.toArray(), [])

  return {
    categories: categories ?? [],
    isLoading: categories === undefined,
    create: expenseCategoriesRepo.create,
    update: expenseCategoriesRepo.update,
    remove: expenseCategoriesRepo.remove,
  }
}