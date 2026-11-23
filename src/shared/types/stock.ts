import type { ID, ISODate } from './common'

export type StockMovementType = 'in' | 'out' | 'adjustment' | 'sale' | 'return'

export interface StockMovement {
  id: ID
  productId: ID
  type: StockMovementType
  quantity: number
  quantityBefore: number
  quantityAfter: number
  reason?: string
  saleId?: ID
  userId?: ID
  createdAt: ISODate
}