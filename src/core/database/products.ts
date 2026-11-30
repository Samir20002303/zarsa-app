import { db } from './index'
import { generateId, now } from './helpers'
import type { Product, StockMovement } from '@/shared/types'

export const productsRepo = {
  async create(data: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<Product> {
    const record: Product = {
      ...data,
      id: generateId(),
      createdAt: now(),
      updatedAt: now(),
    }

    return db.transaction('rw', db.products, db.stockMovements, async () => {
      await db.products.add(record)

      // ✅ Trace le stock initial comme mouvement
      if (record.stockQuantity > 0) {
        const movement: StockMovement = {
          id: generateId(),
          productId: record.id,
          type: 'in',
          quantity: record.stockQuantity,
          quantityBefore: 0,
          quantityAfter: record.stockQuantity,
          reason: 'Stock initial',
          createdAt: now(),
        }
        await db.stockMovements.add(movement)
      }

      return record
    })
  },

  async update(id: string, data: Partial<Omit<Product, 'id' | 'createdAt'>>): Promise<Product> {
    const existing = await db.products.get(id)
    if (!existing) throw new Error('Product ' + id + ' not found')

    // ⚠️ Sécurité : ne JAMAIS modifier le stock via update()
    // Le stock se modifie UNIQUEMENT via applyStockChange()
    const safeData = { ...data }
    delete safeData.stockQuantity

    const updated: Product = { ...existing, ...safeData, updatedAt: now() }
    await db.products.put(updated)
    return updated
  },

  remove: (id: string) => db.products.delete(id),
  getById: (id: string) => db.products.get(id),
  getAll: () => db.products.toArray(),
}