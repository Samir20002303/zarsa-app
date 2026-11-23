import { db } from './index'
import { generateId, now } from './helpers'
import type { Expense, ExpenseCategory } from '@/shared/types'

export const expensesRepo = {
  async create(data: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>): Promise<Expense> {
    const record: Expense = {
      ...data,
      id: generateId(),
      createdAt: now(),
      updatedAt: now(),
    }
    await db.expenses.add(record)
    return record
  },

  async update(id: string, data: Partial<Omit<Expense, 'id' | 'createdAt'>>): Promise<Expense> {
    const existing = await db.expenses.get(id)
    if (!existing) throw new Error('Expense ' + id + ' not found')
    const updated: Expense = { ...existing, ...data, updatedAt: now() }
    await db.expenses.put(updated)
    return updated
  },

  remove: (id: string) => db.expenses.delete(id),
  getById: (id: string) => db.expenses.get(id),
  getAll: () => db.expenses.toArray(),
}

export const expenseCategoriesRepo = {
  async create(data: Omit<ExpenseCategory, 'id' | 'createdAt' | 'updatedAt'>): Promise<ExpenseCategory> {
    const record: ExpenseCategory = {
      ...data,
      id: generateId(),
      createdAt: now(),
      updatedAt: now(),
    }
    await db.expenseCategories.add(record)
    return record
  },

  async update(
    id: string,
    data: Partial<Omit<ExpenseCategory, 'id' | 'createdAt'>>
  ): Promise<ExpenseCategory> {
    const existing = await db.expenseCategories.get(id)
    if (!existing) throw new Error('ExpenseCategory ' + id + ' not found')
    const updated: ExpenseCategory = { ...existing, ...data, updatedAt: now() }
    await db.expenseCategories.put(updated)
    return updated
  },

  remove: (id: string) => db.expenseCategories.delete(id),
  getById: (id: string) => db.expenseCategories.get(id),
  getAll: () => db.expenseCategories.toArray(),
}