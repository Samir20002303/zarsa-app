import { db } from './index'
import type { Settings } from '@/shared/types'
import { hashPin, isPinHashed } from '@/core/security/pin'

const SETTINGS_ID = 'main'

export const settingsRepo = {
  async get(): Promise<Settings | undefined> {
    return db.settings.get(SETTINGS_ID)
  },

  async save(
    data: Omit<Settings, 'id' | 'createdAt' | 'updatedAt'>,
    userId?: string
  ): Promise<Settings> {
    const existing = await db.settings.get(SETTINGS_ID)
    const now = new Date().toISOString()

    // Hacher le PIN s'il est fourni en clair
    let pinCode = data.pinCode
    if (pinCode && !isPinHashed(pinCode)) {
      pinCode = await hashPin(pinCode)
    }

    const dataToSave = { ...data, pinCode }

    if (existing) {
      const updated: Settings = {
        ...existing,
        ...dataToSave,
        pinCode: dataToSave.pinCode ?? existing.pinCode,
        // Conserver l'userId existant, sinon prendre le nouveau
        userId: existing.userId ?? userId,
        updatedAt: now,
      }
      await db.settings.put(updated)
      return updated
    }

    const created: Settings = {
      ...dataToSave,
      id: SETTINGS_ID,
      userId,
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