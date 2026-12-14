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
 * @param quantity  Quantité vendue
 * @param unitPrice Prix de l'unité de vente choisie (pas product.sellingPrice !)
 * @param lotSize   Taille du lot (optionnel)
 * @param lotPrice  Prix du lot (optionnel)
 */
export function calculatePrice(
  quantity: number,
  unitPrice: number,
  lotSize?: number,
  lotPrice?: number
): number {
  return calculatePriceFromFields(quantity, unitPrice, lotSize, lotPrice)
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

/**
 * Calcule la quantité à vendre pour un montant donné, en appliquant le bonus.
 * Retourne :
 * - quantity : quantité avec bonus (ex: 9)
 * - baseQuantity : quantité sans bonus (ex: 8)
 * - total : montant réellement utilisé
 * - details : description lisible
 * - remainder : reste non utilisé
 * - bonus : nombre d'unités offertes
 */
/**
 * Calcule la quantité à vendre pour un montant donné, en appliquant le bonus.
 * @param isWeight Si true, autorise les quantités décimales (produits au poids)
 */
export function calculateQuantityFromAmount(
  amount: number,
  unitPrice: number,
  lotSize?: number,
  lotPrice?: number,
  isWeight: boolean = false
): {
  quantity: number
  baseQuantity: number
  total: number
  details: string
  remainder: number
  bonus: number
} {
  // Pas de lot → division simple
  if (!lotSize || !lotPrice || lotSize <= 1) {
    const rawQuantity = amount / unitPrice
    const quantity = isWeight ? rawQuantity : Math.floor(rawQuantity)
    const total = isWeight
      ? Math.round(rawQuantity * unitPrice)
      : quantity * unitPrice

    return {
      quantity,
      baseQuantity: quantity,
      total,
      details: isWeight
        ? `${quantity.toFixed(2)} × ${unitPrice.toLocaleString('fr-FR')} FC`
        : `${quantity} × ${unitPrice.toLocaleString('fr-FR')} FC`,
      remainder: amount - total,
      bonus: 0,
    }
  }

  // Avec lot → maximiser les lots, compléter avec des unités
  const lots = Math.floor(amount / lotPrice)
  const resteApresLots = amount - lots * lotPrice

  const unites = isWeight
    ? resteApresLots / unitPrice        // décimales si poids
    : Math.floor(resteApresLots / unitPrice)

  const baseQuantity = lots * lotSize + unites
  const total = lots * lotPrice + unites * unitPrice

  const quantityWithBonus = getQuantityToGiveFromFields(
    baseQuantity,
    unitPrice,
    lotSize,
    lotPrice
  )
  const bonus = quantityWithBonus - baseQuantity

  const parts: string[] = []
  if (lots > 0) parts.push(`${lots} × ${lotSize}`)
  if (unites > 0) parts.push(`${isWeight ? unites.toFixed(2) : unites}`)

  return {
    quantity: quantityWithBonus,
    baseQuantity,
    total: Math.round(total),
    details: parts.join(' + ') || '0',
    remainder: Math.round(amount - total),
    bonus,
  }
}