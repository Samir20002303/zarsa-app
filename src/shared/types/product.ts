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

    // ✅ Prix dégressif (optionnel)
  /** Nombre d'unités dans le lot (ex: 3 pour "3 bonbons") */
  lotSize?: number
  /** Prix du lot (ex: 50 FC pour "3 bonbons") */
  lotPrice?: number
}