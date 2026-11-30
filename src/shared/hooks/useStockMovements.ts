import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/core/database'
import type { StockMovement } from '@/shared/types'

interface UseStockMovementsResult {
  movements: StockMovement[]
  isLoading: boolean
}

export function useStockMovements(productId?: string): UseStockMovementsResult {
  const movements = useLiveQuery(async () => {
    const rows = productId
      ? await db.stockMovements.where('productId').equals(productId).toArray()
      : await db.stockMovements.toArray()
    // Tri décroissant : plus récent en premier
    return rows.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }, [productId])

  return {
    movements: movements ?? [],
    isLoading: movements === undefined,
  }
}