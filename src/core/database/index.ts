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
  }
}

export const db = new PosDatabase()

export async function resetDatabase(): Promise<void> {
  await db.delete()
  await db.open()
}