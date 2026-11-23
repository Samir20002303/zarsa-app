import { db } from './index'
import { generateId, now } from './helpers'
import type { Category } from '@/shared/types'

export const categoriesRepo = {
  async create(data: Omit<Category, 'id' | 'createdAt' | 'updatedAt'>): Promise<Category> {
    const record: Category = {
      ...data,
      id: generateId(),
      createdAt: now(),
      updatedAt: now(),
    }
    await db.categories.add(record)
    return record
  },

  async update(id: string, data: Partial<Omit<Category, 'id' | 'createdAt'>>): Promise<Category> {
    const existing = await db.categories.get(id)
    if (!existing) throw new Error('Category ' + id + ' not found')
    const updated: Category = { ...existing, ...data, updatedAt: now() }
    await db.categories.put(updated)
    return updated
  },

  remove: (id: string) => db.categories.delete(id),
  getById: (id: string) => db.categories.get(id),
  getAll: () => db.categories.toArray(),
}