import { db } from './index'
import type { StockMovement } from '@/shared/types'

export const stockMovementsRepo = {
  async create(data: Omit<StockMovement, 'id'>): Promise<StockMovement> {
    const record = { ...data, id: crypto.randomUUID() } as StockMovement
    await db.stockMovements.add(record)
    return record
  },
  getById: (id: string) => db.stockMovements.get(id),
  getAll: () => db.stockMovements.toArray(),
  getByProduct: (productId: string) =>
    db.stockMovements.where('productId').equals(productId).toArray(),
  remove: (id: string) => db.stockMovements.delete(id),
}