import Dexie, { type EntityTable } from 'dexie'
import type {
  Settings,
  Category,
  Product,
  StockMovement,
  Sale,
  SaleItem,
  Expense,
  ExpenseCategory,
  Customer,
  Payment,
  CashSession,
  CashMovement,
} from '@/shared/types'

class PosDatabase extends Dexie {
  settings!: EntityTable<Settings, 'id'>
  categories!: EntityTable<Category, 'id'>
  products!: EntityTable<Product, 'id'>
  stockMovements!: EntityTable<StockMovement, 'id'>
  sales!: EntityTable<Sale, 'id'>
  saleItems!: EntityTable<SaleItem, 'id'>
  expenses!: EntityTable<Expense, 'id'>
  expenseCategories!: EntityTable<ExpenseCategory, 'id'>
  customers!: EntityTable<Customer, 'id'>
  payments!: EntityTable<Payment, 'id'>
  cashSessions!: EntityTable<CashSession, 'id'>
  cashMovements!: EntityTable<CashMovement, 'id'>

  constructor() {
    super('pos-database')

    // Version 11 (existante)
    this.version(11).stores({
      settings: 'id',
      categories: 'id, name',
      products: 'id, name, sku, barcode, categoryId, isActive',
      stockMovements: 'id, productId, type, createdAt',
      sales: 'id, saleNumber, customerId, createdAt',
      saleItems: 'id, saleId, productId',
      expenses: 'id, categoryId, date',
      expenseCategories: 'id, name',
      customers: 'id, name, phone',
      payments: 'id, customerId, saleId, createdAt',
      cashSessions: 'id, openedAt, closedAt',
      cashMovements: 'id, sessionId, type, createdAt',
    })

    // ✅ Version 12 : unités de vente multiples
    this.version(12)
      .stores({
        // ⚠️ Les index sont INCHANGÉS. Seuls les champs des objets changent.
        // Dexie n'a pas besoin de recréer les tables pour ajouter des champs.
        // La migration se fait via .upgrade()
        settings: 'id',
        categories: 'id, name',
        products: 'id, name, sku, barcode, categoryId, isActive',
        stockMovements: 'id, productId, type, createdAt',
        sales: 'id, saleNumber, customerId, createdAt',
        saleItems: 'id, saleId, productId',
        expenses: 'id, categoryId, date',
        expenseCategories: 'id, name',
        customers: 'id, name, phone',
        payments: 'id, customerId, saleId, createdAt',
        cashSessions: 'id, openedAt, closedAt',
        cashMovements: 'id, sessionId, type, createdAt',
      })
      .upgrade(async (tx) => {
        // 1. Migrer les produits : ajouter saleType + saleUnits
        await tx
          .table<Product>('products')
          .toCollection()
          .modify((product) => {
            // Détecter si l'unité est un poids
            const weightUnits = ['kg', 'g', 'l', 'ml', 'kilogramme', 'gramme', 'litre', 'millilitre']
            const isWeight = weightUnits.includes(product.unit?.toLowerCase() ?? '')

            product.saleType = isWeight ? 'weight' : 'unit'

            // Créer une unité de vente par défaut = l'unité de base
            if (!product.saleUnits || product.saleUnits.length === 0) {
              product.saleUnits = [
                {
                  name: product.unit || 'unité',
                  factor: 1,
                  price: product.sellingPrice,
                },
              ]
            }
          })

        // 2. Migrer les saleItems : ajouter unitSold + quantityInBaseUnit
        await tx
          .table<SaleItem>('saleItems')
          .toCollection()
          .modify((item) => {
            item.unitSold = item.unitSold ?? 'unité'
            item.quantityInBaseUnit = item.quantityInBaseUnit ?? item.quantity
          })
      })
        // ✅ Version 13 : prix dégressif (champs optionnels, pas de migration de données)
    this.version(13).stores({
      settings: 'id',
      categories: 'id, name',
      products: 'id, name, sku, barcode, categoryId, isActive',
      stockMovements: 'id, productId, type, createdAt',
      sales: 'id, saleNumber, customerId, createdAt',
      saleItems: 'id, saleId, productId',
      expenses: 'id, categoryId, date',
      expenseCategories: 'id, name',
      customers: 'id, name, phone',
      payments: 'id, customerId, saleId, createdAt',
      cashSessions: 'id, openedAt, closedAt',
      cashMovements: 'id, sessionId, type, createdAt',
    })

        // ✅ Version 14 : statut de vente (completed / cancelled)
    this.version(14).stores({
      settings: 'id',
      categories: 'id, name',
      products: 'id, name, sku, barcode, categoryId, isActive',
      stockMovements: 'id, productId, type, createdAt',
      sales: 'id, saleNumber, customerId, createdAt',
      saleItems: 'id, saleId, productId',
      expenses: 'id, categoryId, date',
      expenseCategories: 'id, name',
      customers: 'id, name, phone',
      payments: 'id, customerId, saleId, createdAt',
      cashSessions: 'id, openedAt, closedAt',
      cashMovements: 'id, sessionId, type, createdAt',
    }).upgrade(async (tx) => {
      await tx.table<Sale>('sales').toCollection().modify((sale) => {
        sale.status = sale.status ?? 'completed'
      })
    })
  }
}

export const db = new PosDatabase()

export async function resetDatabase(): Promise<void> {
  await db.delete()
  await db.open()
}