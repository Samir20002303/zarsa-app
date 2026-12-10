import type { Amount, ID } from './common'

/** Article dans le panier de la caisse (état local, pas persisté) */
export interface CartItem {
  productId: ID
  productName: string
  unitPrice: Amount
  quantity: number
  /** Sous-total = unitPrice × quantity (ou prix dégressif si lot configuré) */
  subtotal: Amount
  /** Image du produit (pour l'affichage) */
  imageBase64?: string
  /** Unité (pièce, kg, etc.) */
  unit: string
  /** Stock disponible au moment de l'ajout */
  availableStock: number

  unitSold: string
  unitFactor: number
  quantityInBaseUnit: number

  // ✅ Prix dégressif (copié depuis le produit au moment de l'ajout)
  lotSize?: number
  lotPrice?: number

  quantityToGive: number
}