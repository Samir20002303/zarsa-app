import type { Product } from '@/shared/types'

/**
 * Calcule le prix à partir des champs bruts (utile pour CartItem).
 */
export function calculatePriceFromFields(
  quantity: number,
  unitPrice: number,
  lotSize?: number,
  lotPrice?: number
): number {
  if (!lotSize || !lotPrice || lotSize <= 1) {
    return quantity * unitPrice
  }
  const lots = Math.floor(quantity / lotSize)
  const reste = quantity % lotSize
  return lots * lotPrice + reste * unitPrice
}

/**
 * Calcule le prix total d'une quantité de produit, en appliquant
 * automatiquement le prix dégressif si configuré.
 *
 * Exemple : 7 bonbons avec prix unitaire 25 FC et lot de 3 pour 50 FC
 *   → 7 ÷ 3 = 2 lots = 2 × 50 = 100 FC
 *   → reste 1 bonbon = 1 × 25 = 25 FC
 *   → total = 125 FC
 */
export function calculatePrice(quantity: number, product: Product): number {
  return calculatePriceFromFields(
    quantity,
    product.sellingPrice,
    product.lotSize,
    product.lotPrice
  )
}

/**
 * Retourne le détail du calcul pour l'affichage.
 * Exemple : "2 × 3 pièce + 1 pièce"
 */
export function describePrice(quantity: number, product: Product): string {
  if (!product.lotSize || !product.lotPrice || product.lotSize <= 1) {
    return `${quantity} × ${product.sellingPrice.toLocaleString('fr-FR')} FC`
  }
  const lots = Math.floor(quantity / product.lotSize)
  const reste = quantity % product.lotSize
  const parts: string[] = []
  if (lots > 0) parts.push(`${lots} × ${product.lotSize} ${product.unit}`)
  if (reste > 0) parts.push(`${reste} ${product.unit}`)
  return parts.join(' + ')
}

/**
 * Calcule la quantité à donner au client.
 * Si le client paie pour un lot complet (ex: 5 bonbons = 100 FC = 6 bonbons),
 * on recommande de donner le lot complet.
 */
export function getQuantityToGive(quantity: number, product: Product): number {
  if (!product.lotSize || !product.lotPrice || product.lotSize <= 1) {
    return quantity
  }
  return getQuantityToGiveFromFields(
    quantity,
    product.sellingPrice,
    product.lotSize,
    product.lotPrice
  )
}

export function getQuantityToGiveFromFields(
  quantity: number,
  unitPrice: number,
  lotSize?: number,
  lotPrice?: number
): number {
  if (!lotSize || !lotPrice || lotSize <= 1) return quantity

  const currentPrice = calculatePriceFromFields(quantity, unitPrice, lotSize, lotPrice)

  let maxQty = quantity
  for (let n = quantity + 1; n <= quantity + lotSize - 1; n++) {
    if (calculatePriceFromFields(n, unitPrice, lotSize, lotPrice) === currentPrice) {
      maxQty = n
    } else {
      break
    }
  }
  return maxQty
}