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