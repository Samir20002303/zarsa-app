import type { Currency, ID, ISODate } from './common'

export interface Settings {
  id: ID
  shopName: string
  shopAddress?: string
  shopPhone?: string
  shopEmail?: string
  currency: Currency
  pinCode?: string
  receiptFooter?: string
  logoBase64?: string

  userId?: ID
    /** Statut de l'abonnement */
  subscriptionStatus?: 'trial' | 'active' | 'expired'
  /** Date de fin d'essai ou d'abonnement (ISO) */
  subscriptionEndDate?: string
  /** Date de la dernière vérification serveur réussie */
  lastVerifiedAt?: string
  /** Identifiant unique de l'appareil */
  deviceId?: string

  pinEnabled?: boolean
  /** Hash du code de récupération PIN (affiché une fois à la création) */
  pinRecoveryCodeHash?: string
  /** Date de la dernière sauvegarde */
  lastBackupAt?: ISODate

  createdAt: ISODate
  updatedAt: ISODate
}