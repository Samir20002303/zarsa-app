import { db } from '@/core/database'
import { now } from '@/core/database/helpers'

export type SubscriptionStatus = 'trial' | 'active' | 'expired'

export interface SubscriptionInfo {
  status: SubscriptionStatus
  endDate: string | null
  lastVerifiedAt: string | null
  daysRemaining: number | null
}

/**
 * Vérifie le statut d'abonnement.
 * Version MVP : retourne toujours 'active' (pas de blocage).
 * Version post-MVP : interroge Firebase.
 */
export async function checkSubscription(): Promise<SubscriptionInfo> {
  const settings = await db.settings.get('main')
  
  // MVP : si pas de statut, on considère l'abonnement actif
  if (!settings?.subscriptionStatus) {
    return {
      status: 'active',
      endDate: null,
      lastVerifiedAt: now(),
      daysRemaining: null,
    }
  }

  const endDate = settings.subscriptionEndDate ?? null
  const lastVerifiedAt = settings.lastVerifiedAt ?? null
  
  let daysRemaining: number | null = null
  if (endDate) {
    const diff = new Date(endDate).getTime() - Date.now()
    daysRemaining = Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)))
  }

  return {
    status: settings.subscriptionStatus,
    endDate,
    lastVerifiedAt,
    daysRemaining,
  }
}

/**
 * Active un abonnement (appelé manuellement après paiement).
 */
export async function activateSubscription(days = 30): Promise<void> {
  const settings = await db.settings.get('main')
  if (!settings) throw new Error('Paramètres du commerce introuvables.')
  
  const endDate = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString()
  
  await db.settings.put({
    ...settings,
    subscriptionStatus: 'active',
    subscriptionEndDate: endDate,
    lastVerifiedAt: now(),
    updatedAt: now(),
  })
}