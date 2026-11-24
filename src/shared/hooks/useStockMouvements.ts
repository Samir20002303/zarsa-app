import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/core/database'

export function useStockMovements(productId?: string) {
  const movements = useLiveQuery(
    () =>
      productId
        ? db.stockMovements.where('productId').equals(productId).reverse().sortBy('createdAt')
        : db.stockMovements.orderBy('createdAt').reverse().toArray(),
    [productId]
  )

  return {
    movements: movements ?? [],
    isLoading: movements === undefined,
  }
}