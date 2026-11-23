import { db } from './index'
import { generateId, now } from './helpers'
import type { Customer, Payment } from '@/shared/types'

export const customersRepo = {
  async create(data: Omit<Customer, 'id' | 'createdAt' | 'updatedAt'>): Promise<Customer> {
    const record: Customer = {
      ...data,
      id: generateId(),
      createdAt: now(),
      updatedAt: now(),
    }
    await db.customers.add(record)
    return record
  },

  async update(id: string, data: Partial<Omit<Customer, 'id' | 'createdAt'>>): Promise<Customer> {
    const existing = await db.customers.get(id)
    if (!existing) throw new Error('Customer ' + id + ' not found')
    const updated: Customer = { ...existing, ...data, updatedAt: now() }
    await db.customers.put(updated)
    return updated
  },

  remove: (id: string) => db.customers.delete(id),
  getById: (id: string) => db.customers.get(id),
  getAll: () => db.customers.toArray(),
}

export const paymentsRepo = {
  async create(data: Omit<Payment, 'id'>): Promise<Payment> {
    const record: Payment = { ...data, id: generateId() }
    await db.payments.add(record)
    return record
  },

  getById: (id: string) => db.payments.get(id),
  getAll: () => db.payments.toArray(),
  getByCustomer: (customerId: string) =>
    db.payments.where('customerId').equals(customerId).toArray(),
  remove: (id: string) => db.payments.delete(id),
}