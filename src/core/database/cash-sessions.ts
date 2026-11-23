import { db } from './index'
import type { CashSession } from '@/shared/types'

export const cashSessionsRepo = {
  async create(data: Omit<CashSession, 'id'>): Promise<CashSession> {
    const record = { ...data, id: crypto.randomUUID() } as CashSession
    await db.cashSessions.add(record)
    return record
  },
  update: async (id: string, data: Partial<Omit<CashSession, 'id'>>): Promise<CashSession> => {
    const existing = await db.cashSessions.get(id)
    if (!existing) throw new Error('CashSession ' + id + ' not found')
    const updated = { ...existing, ...data } as CashSession
    await db.cashSessions.put(updated)
    return updated
  },
  getById: (id: string) => db.cashSessions.get(id),
  getAll: () => db.cashSessions.toArray(),
  remove: (id: string) => db.cashSessions.delete(id),
}