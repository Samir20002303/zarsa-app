import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/core/database'
import { settingsRepo } from '@/core/database/settings'

export function useSettings() {
  const data = useLiveQuery(async () => {
    await db.open()
    const settings = await db.settings.get('main')
    const count = await db.settings.count()
    return { settings, isConfigured: count > 0 }
  }, [])

  return {
    settings: data?.settings,
    isConfigured: data?.isConfigured ?? false,
    isLoading: data === undefined,
    save: settingsRepo.save,
  }
}