import { doc, getDoc } from 'firebase/firestore'
import { db as firestore } from '@/core/firebase/config'

export interface UserAccessInfo {
  active: boolean
  email: string | null
  shopName: string | null
  lastSeenAt: string | null
}

/**
 * Vérifie si l'utilisateur est actif dans Firestore.
 * Lecture du document users/{uid}.
 * - Si le document n'existe pas → active: false (compte inconnu)
 * - Si active: false → l'utilisateur est bloqué
 * - Si active: true → l'utilisateur peut utiliser l'app
 */
export async function checkUserAccess(uid: string): Promise<UserAccessInfo> {
  try {
    const userDoc = await getDoc(doc(firestore, 'users', uid))

    if (!userDoc.exists()) {
      return {
        active: false,
        email: null,
        shopName: null,
        lastSeenAt: null,
      }
    }

    const data = userDoc.data()
    return {
      active: data.active === true,
      email: data.email ?? null,
      shopName: data.shopName ?? null,
      lastSeenAt: data.lastSeenAt?.toDate?.()?.toISOString() ?? null,
    }
  } catch (err) {
    // En cas d'erreur réseau (hors ligne), on laisse passer pour ne pas bloquer
    // le commerçant qui n'a pas Internet. La vérification sera refaite plus tard.
    console.error('Erreur checkUserAccess :', err)
    return {
      active: true, // ⚠️ Tolérance hors ligne : on laisse passer
      email: null,
      shopName: null,
      lastSeenAt: null,
    }
  }
}

export type SubscriptionStatus = 'trial' | 'active' | 'expired'

export interface SubscriptionInfo {
  status: SubscriptionStatus
  endDate: string | null
  lastVerifiedAt: string | null
  daysRemaining: number | null
}

/**
 * @deprecated Le plan n'utilise plus l'abonnement. Retourne toujours 'active'.
 * Utilisez checkUserAccess() à la place.
 */
export async function checkSubscription(): Promise<SubscriptionInfo> {
  return {
    status: 'active',
    endDate: null,
    lastVerifiedAt: new Date().toISOString(),
    daysRemaining: null,
  }
}