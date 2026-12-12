import type { Amount, ID, ISODate, PaymentMethod } from './common'

export type SaleStatus = 'completed' | 'cancelled'

export interface SaleItem {
  id: ID
  saleId: ID
  productId: ID
  productName: string
  unitPrice: Amount
  quantity: number
  subtotal: Amount

  unitSold: string
  quantityInBaseUnit: number
  quantityToGive?: number
}

export interface Sale {
  id: ID
  saleNumber: string
  customerId?: ID
  items: SaleItem[]
  subtotal: Amount
  discount: Amount
  total: Amount
  paymentMethod: PaymentMethod
  amountReceived: Amount
  change: Amount
  isCredit: boolean
  createdAt: ISODate

  // Annulation / remboursement
  status: SaleStatus
  cancelledAt?: ISODate
  cancelReason?: string
}