import { db } from './index'
import { generateId, now } from './helpers'
import type { Product } from '@/shared/types'

export const productsRepo = {
  async create(data: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<Product> {
    const record: Product = {
      ...data,
      id: generateId(),
      createdAt: now(),
      updatedAt: now(),
    }
    await db.products.add(record)
    return record
  },

  async update(id: string, data: Partial<Omit<Product, 'id' | 'createdAt'>>): Promise<Product> {
    const existing = await db.products.get(id)
    if (!existing) throw new Error('Product ' + id + ' not found')
    const updated: Product = { ...existing, ...data, updatedAt: now() }
    await db.products.put(updated)
    return updated
  },

  remove: (id: string) => db.products.delete(id),
  getById: (id: string) => db.products.get(id),
  getAll: () => db.products.toArray(),
}