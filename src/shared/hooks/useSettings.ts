import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/core/database'
import { settingsRepo } from '@/core/database/settings'
import { useAuth } from '@/shared/contexts/AuthContext'

export function useSettings() {
  const { user } = useAuth()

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
    save: (data: Parameters<typeof settingsRepo.save>[0]) =>
      settingsRepo.save(data, user?.uid),
  }
}