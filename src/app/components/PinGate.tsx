import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { usePinLock } from '@/shared/hooks/usePinLock'
import { PinLockScreen } from './PinLockScreen'

interface PinGateProps {
  children: ReactNode
}

/**
 * Protège une route par PIN.
 * - Si aucun PIN configuré OU PIN désactivé → laisse passer.
 * - Si PIN activé et session non déverrouillée → affiche l'écran de verrouillage.
 * - Au démontage → verrouille automatiquement (session).
 */
export function PinGate({ children }: PinGateProps) {
  const { isProtected, isLocked, unlock, lock } = usePinLock()

  useEffect(() => {
    return () => {
      lock()
    }
  }, [lock])

  if (!isProtected) return <>{children}</>
  if (isLocked) return <PinLockScreen onUnlock={unlock} />

  return <>{children}</>
}