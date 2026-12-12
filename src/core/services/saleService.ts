import { db } from '@/core/database'
import { generateId, now } from '@/core/database/helpers'
import { applyStockChange } from './stockService'
import type { Sale, SaleItem, CartItem, PaymentMethod } from '@/shared/types'

interface CreateSaleParams {
  items: CartItem[]
  paymentMethod: PaymentMethod
  amountReceived: number
  isCredit: boolean
  customerId?: string
}

async function generateSaleNumber(): Promise<string> {
  const year = new Date().getFullYear()
  const prefix = `V-${year}-`
  const count = await db.sales.where('saleNumber').startsWith(prefix).count()
  return `${prefix}${String(count + 1).padStart(4, '0')}`
}

export async function createSale(params: CreateSaleParams): Promise<Sale> {
  const { items, paymentMethod, amountReceived, isCredit, customerId } = params

  if (items.length === 0) {
    throw new Error('Le panier est vide.')
  }

  if (!isCredit && amountReceived < items.reduce((s, i) => s + i.subtotal, 0)) {
    throw new Error('Le montant reçu est insuffisant.')
  }

  return db.transaction('rw', db.sales, db.saleItems, db.products, db.stockMovements, db.customers, async () => {
    const saleNumber = await generateSaleNumber()
    const saleId = generateId()
    const createdAt = now()

    const subtotal = items.reduce((s, i) => s + i.subtotal, 0)
    const total = subtotal
    const change = isCredit ? 0 : Math.max(0, amountReceived - total)

    // ✅ Construire les SaleItem avec unitSold et quantityInBaseUnit
    const saleItems: SaleItem[] = items.map((item) => ({
      id: generateId(),
      saleId,
      productId: item.productId,
      productName: item.productName,
      unitPrice: item.unitPrice,
      quantity: item.quantity,
      subtotal: item.subtotal,
      unitSold: item.unitSold,
      quantityInBaseUnit: item.quantityInBaseUnit,
      quantityToGive: item.quantityToGive,
    }))

    const sale: Sale = {
      id: saleId,
      saleNumber,
      customerId: customerId ?? undefined,
      items: saleItems,
      subtotal,
      discount: 0,
      total,
      paymentMethod,
      amountReceived: isCredit ? 0 : amountReceived,
      change,
      isCredit,
      createdAt,
      status: 'completed'
    }

    await db.sales.add(sale)
    await db.saleItems.bulkAdd(saleItems)

    // ✅ Déduire le stock en unités de base
    for (const item of items) {
      await applyStockChange({
        productId: item.productId,
        type: 'sale',
        quantity: item.quantityInBaseUnit, // ← unités de base
        reason: `Vente ${saleNumber} (${item.quantity} ${item.unitSold})`,
        saleId,
      })
    }

    if (isCredit && customerId) {
      const customer = await db.customers.get(customerId)
      if (customer) {
        await db.customers.put({
          ...customer,
          balance: customer.balance + total,
          updatedAt: now(),
        })
      }
    }

    return sale
  })
}

/**
 * Annule une vente (uniquement les ventes du jour).
 * - Remet le stock
 * - Annule la dette client (si crédit)
 * - Crée un mouvement de caisse de remboursement (si espèces)
 * - Marque la vente comme 'cancelled'
 */
export async function cancelSale(saleId: string, reason?: string): Promise<Sale> {
  return db.transaction(
    'rw',
    [db.sales, db.products, db.stockMovements, db.customers, db.cashMovements, db.cashSessions],
    async () => {
      const sale = await db.sales.get(saleId)
      if (!sale) throw new Error('Vente introuvable.')
      if (sale.status === 'cancelled') throw new Error('Cette vente est déjà annulée.')

      // ✅ Vérifier que la vente est du jour
      const saleDate = new Date(sale.createdAt).toDateString()
      const today = new Date().toDateString()
      if (saleDate !== today) {
        throw new Error('Vous ne pouvez annuler que les ventes du jour.')
      }

      // ✅ Remettre le stock
      for (const item of sale.items) {
        await applyStockChange({
          productId: item.productId,
          type: 'in',
          quantity: item.quantityInBaseUnit,
          reason: `Annulation vente ${sale.saleNumber}`,
          saleId,
        })
      }

      // ✅ Si crédit, annuler la dette du client
      if (sale.isCredit && sale.customerId) {
        const customer = await db.customers.get(sale.customerId)
        if (customer) {
          await db.customers.put({
            ...customer,
            balance: Math.max(0, customer.balance - sale.total),
            updatedAt: now(),
          })
        }
      }

      // ✅ Si espèces, créer un mouvement de caisse (remboursement)
      if (!sale.isCredit) {
        const openSession = await db.cashSessions.filter((s) => !s.closedAt).first()
        if (openSession) {
          await db.cashMovements.add({
            id: generateId(),
            sessionId: openSession.id,
            type: 'out',
            amount: sale.total,
            reason: `Remboursement vente ${sale.saleNumber}`,
            createdAt: now(),
          } as never)
        }
      }

      // ✅ Marquer la vente comme annulée
      const cancelled: Sale = {
        ...sale,
        status: 'cancelled',
        cancelledAt: now(),
        cancelReason: reason || undefined,
      }
      await db.sales.put(cancelled)
      return cancelled
    }
  )
}