import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { usePinLock } from '@/shared/hooks/usePinLock'
import { PinLockScreen } from './PinLockScreen'

interface PinGateProps {
  children: ReactNode
}

/**
 * Protège une route par PIN.
 * - Si aucun PIN n'est configuré → laisse passer.
 * - Si un PIN est configuré et la session n'est pas déverrouillée → affiche l'écran de verrouillage.
 * - Si la session est déverrouillée → laisse passer.
 * - Au démontage (sortie de la page) → verrouille automatiquement.
 */
export function PinGate({ children }: PinGateProps) {
  const { hasPin, isLocked, unlock, lock } = usePinLock()

  // Verrouiller quand on quitte la page protégée
  useEffect(() => {
    return () => {
      lock()
    }
  }, [lock])

  if (!hasPin) return <>{children}</>
  if (isLocked) return <PinLockScreen onUnlock={unlock} />

  return <>{children}</>
}