import { useState, useCallback } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/core/database'
import { verifyPin } from '@/core/security/pin'

const SESSION_KEY = 'pos-unlocked'

export function usePinLock() {
  const settings = useLiveQuery(async () => {
    await db.open()
    return db.settings.get('main')
  }, [])

  const isLoading = settings === undefined
  const pinCode = settings?.pinCode

  const [isSessionUnlocked, setIsSessionUnlocked] = useState<boolean>(() => {
    if (typeof sessionStorage === 'undefined') return false
    return sessionStorage.getItem(SESSION_KEY) === 'true'
  })

  const hasPin = !!pinCode
  const isLocked = hasPin && !isSessionUnlocked

  const unlock = useCallback(
    async (pin: string): Promise<boolean> => {
      if (!pinCode) return true
      const ok = await verifyPin(pin, pinCode)
      if (ok) {
        setIsSessionUnlocked(true)
        sessionStorage.setItem(SESSION_KEY, 'true')
      }
      return ok
    },
    [pinCode]
  )

  const lock = useCallback(() => {
    setIsSessionUnlocked(false)
    sessionStorage.removeItem(SESSION_KEY)
  }, [])

  return {
    hasPin,
    isLocked,
    isUnlocked: !isLocked,
    isLoading,
    unlock,
    lock,
  }
}