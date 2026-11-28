import type { Amount, ID, ISODate, SaleType, SaleUnit } from './common'

export interface Product {
  id: ID
  name: string
  sku?: string
  barcode?: string
  categoryId?: ID
  description?: string
  purchasePrice: Amount
  sellingPrice: Amount
  stockQuantity: number
  alertThreshold: number
  unit: string
  isActive: boolean
  imageBase64?: string
  createdAt: ISODate
  updatedAt: ISODate

  saleType: SaleType
  saleUnits: SaleUnit[]
}