import { db } from './index'
import type { Settings } from '@/shared/types'

const SETTINGS_ID = 'main'

export const settingsRepo = {
  async get(): Promise<Settings | undefined> {
    return db.settings.get(SETTINGS_ID)
  },

  async save(data: Omit<Settings, 'id' | 'createdAt' | 'updatedAt'>): Promise<Settings> {
    const existing = await db.settings.get(SETTINGS_ID)
    const now = new Date().toISOString()

    if (existing) {
      const updated: Settings = {
        ...existing,
        ...data,
        updatedAt: now,
      }
      await db.settings.put(updated)
      return updated
    }

    const created: Settings = {
      ...data,
      id: SETTINGS_ID,
      createdAt: now,
      updatedAt: now,
    }
    await db.settings.add(created)
    return created
  },

  async exists(): Promise<boolean> {
    return (await db.settings.count()) > 0
  },
}