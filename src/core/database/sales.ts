import { db } from './index'
import type { Sale, SaleItem } from '@/shared/types'

export const salesRepo = {
  async create(data: Omit<Sale, 'id'>): Promise<Sale> {
    const record = { ...data, id: crypto.randomUUID() } as Sale
    await db.sales.add(record)
    return record
  },
  getById: (id: string) => db.sales.get(id),
  getAll: () => db.sales.toArray(),
  remove: (id: string) => db.sales.delete(id),
}

export const saleItemsRepo = {
  async create(data: Omit<SaleItem, 'id'>): Promise<SaleItem> {
    const record = { ...data, id: crypto.randomUUID() } as SaleItem
    await db.saleItems.add(record)
    return record
  },
  getById: (id: string) => db.saleItems.get(id),
  getAll: () => db.saleItems.toArray(),
  getBySale: (saleId: string) => db.saleItems.where('saleId').equals(saleId).toArray(),
  remove: (id: string) => db.saleItems.delete(id),
}