import { db } from '@/core/database'
import { generateId, now } from '@/core/database/helpers'
import type { StockMovement, StockMovementType } from '@/shared/types'

interface StockChangeParams {
  productId: string
  type: StockMovementType
  quantity: number
  reason?: string
  saleId?: string
}

/**
 * Applique un mouvement de stock et met à jour le produit de manière atomique.
 * Empêche les quantités négatives si le type est 'out' ou 'sale'.
 */
export async function applyStockChange(params: StockChangeParams): Promise<StockMovement> {
  const { productId, type, quantity, reason, saleId } = params

  if (quantity <= 0) {
    throw new Error('La quantité doit être supérieure à zéro.')
  }

  return db.transaction('rw', db.products, db.stockMovements, async () => {
    const product = await db.products.get(productId)
    if (!product) {
      throw new Error('Produit introuvable.')
    }

    const isOutgoing = type === 'out' || type === 'sale'
    const delta = isOutgoing ? -quantity : quantity

    const newQuantity = product.stockQuantity + delta

    if (newQuantity < 0) {
      throw new Error(
        'Stock insuffisant. Quantité disponible : ' + product.stockQuantity + ' ' + product.unit
      )
    }

    // Mise à jour du produit
    await db.products.put({
      ...product,
      stockQuantity: newQuantity,
      updatedAt: now(),
    })

    // Enregistrement du mouvement
    const movement: StockMovement = {
      id: generateId(),
      productId,
      type,
      quantity,
      quantityBefore: product.stockQuantity,
      quantityAfter: newQuantity,
      reason: reason ?? undefined,
      saleId: saleId ?? undefined,
      createdAt: now(),
    }

    await db.stockMovements.add(movement)
    return movement
  })
}

/**
 * Ajuste le stock à une valeur cible (inventaire).
 * Calcule automatiquement le delta et enregistre un mouvement 'adjustment'.
 */
export async function adjustStockTo(
  productId: string,
  targetQuantity: number,
  reason?: string
): Promise<StockMovement> {
  if (targetQuantity < 0) {
    throw new Error('La quantité cible ne peut pas être négative.')
  }

  const product = await db.products.get(productId)
  if (!product) {
    throw new Error('Produit introuvable.')
  }

  const delta = targetQuantity - product.stockQuantity

  if (delta === 0) {
    throw new Error('La quantité est déjà à cette valeur.')
  }

  return applyStockChange({
    productId,
    type: 'adjustment',
    quantity: Math.abs(delta),
    reason: reason ?? (delta > 0 ? 'Ajustement positif' : 'Ajustement négatif'),
  })
}

/**
 * Calcule la valeur totale du stock (prix d'achat × quantité).
 */
export async function computeStockValue(): Promise<{
  purchaseValue: number
  sellingValue: number
  productCount: number
}> {
  const products = await db.products.toArray()
  let purchaseValue = 0
  let sellingValue = 0

  for (const p of products) {
    purchaseValue += p.purchasePrice * p.stockQuantity
    sellingValue += p.sellingPrice * p.stockQuantity
  }

  return { purchaseValue, sellingValue, productCount: products.length }
}