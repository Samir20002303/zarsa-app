import { db } from './index'

const BACKUP_VERSION = 1

export interface BackupData {
  version: number
  exportedAt: string
  tables: {
    settings: unknown[]
    categories: unknown[]
    products: unknown[]
    stockMovements: unknown[]
    sales: unknown[]
    saleItems: unknown[]
    expenses: unknown[]
    expenseCategories: unknown[]
    customers: unknown[]
    payments: unknown[]
    cashSessions: unknown[]
    cashMovements: unknown[]
  }
}

/**
 * Exporte toutes les tables Dexie dans un objet JSON.
 */
export async function exportDatabase(): Promise<BackupData> {
  const [
    settings,
    categories,
    products,
    stockMovements,
    sales,
    saleItems,
    expenses,
    expenseCategories,
    customers,
    payments,
    cashSessions,
    cashMovements,
  ] = await Promise.all([
    db.settings.toArray(),
    db.categories.toArray(),
    db.products.toArray(),
    db.stockMovements.toArray(),
    db.sales.toArray(),
    db.saleItems.toArray(),
    db.expenses.toArray(),
    db.expenseCategories.toArray(),
    db.customers.toArray(),
    db.payments.toArray(),
    db.cashSessions.toArray(),
    db.cashMovements.toArray(),
  ])

  return {
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    tables: {
      settings,
      categories,
      products,
      stockMovements,
      sales,
      saleItems,
      expenses,
      expenseCategories,
      customers,
      payments,
      cashSessions,
      cashMovements,
    },
  }
}

/**
 * Télécharge la sauvegarde sous forme de fichier JSON.
 */
export async function downloadBackup(): Promise<void> {
  const data = await exportDatabase()
  const json = JSON.stringify(data, null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  const date = new Date().toISOString().slice(0, 10)
  link.href = url
  link.download = `pos-backup-${date}.json`
  link.click()
  URL.revokeObjectURL(url)
}

/**
 * Valide la structure d'un fichier de sauvegarde.
 */
export function validateBackup(data: unknown): data is BackupData {
  if (!data || typeof data !== 'object') return false
  const obj = data as Record<string, unknown>
  if (typeof obj.version !== 'number') return false
  if (!obj.tables || typeof obj.tables !== 'object') return false
  const tables = obj.tables as Record<string, unknown>
  const requiredTables = [
    'settings', 'categories', 'products', 'stockMovements',
    'sales', 'saleItems', 'expenses', 'expenseCategories',
    'customers', 'payments', 'cashSessions', 'cashMovements',
  ]
  return requiredTables.every((t) => Array.isArray(tables[t]))
}

/**
 * Restaure la base depuis un objet de sauvegarde.
 * ⚠️ Écrase toutes les données existantes.
 */
export async function importDatabase(data: BackupData): Promise<void> {
  await db.transaction(
    'rw',
    [
      db.settings, db.categories, db.products, db.stockMovements,
      db.sales, db.saleItems, db.expenses, db.expenseCategories,
      db.customers, db.payments, db.cashSessions, db.cashMovements,
    ],
    async () => {
      // Vider toutes les tables
      await Promise.all([
        db.settings.clear(),
        db.categories.clear(),
        db.products.clear(),
        db.stockMovements.clear(),
        db.sales.clear(),
        db.saleItems.clear(),
        db.expenses.clear(),
        db.expenseCategories.clear(),
        db.customers.clear(),
        db.payments.clear(),
        db.cashSessions.clear(),
        db.cashMovements.clear(),
      ])

      // Recharger les données
      await Promise.all([
        db.settings.bulkAdd(data.tables.settings as never[]),
        db.categories.bulkAdd(data.tables.categories as never[]),
        db.products.bulkAdd(data.tables.products as never[]),
        db.stockMovements.bulkAdd(data.tables.stockMovements as never[]),
        db.sales.bulkAdd(data.tables.sales as never[]),
        db.saleItems.bulkAdd(data.tables.saleItems as never[]),
        db.expenses.bulkAdd(data.tables.expenses as never[]),
        db.expenseCategories.bulkAdd(data.tables.expenseCategories as never[]),
        db.customers.bulkAdd(data.tables.customers as never[]),
        db.payments.bulkAdd(data.tables.payments as never[]),
        db.cashSessions.bulkAdd(data.tables.cashSessions as never[]),
        db.cashMovements.bulkAdd(data.tables.cashMovements as never[]),
      ])
    }
  )
}

// ============================================================
// Chiffrement simple (XOR + base64)
// ⚠️ Obfuscation, pas de chiffrement fort. Suffisant pour le MVP.
// Pour un vrai chiffrement, utiliser Web Crypto API (AES-GCM).
// ============================================================

const DEFAULT_KEY = 'pos-backup-2026'

function xorCipher(text: string, key: string): string {
  let result = ''
  for (let i = 0; i < text.length; i++) {
    result += String.fromCharCode(text.charCodeAt(i) ^ key.charCodeAt(i % key.length))
  }
  return result
}

/** Télécharge une sauvegarde chiffrée (.enc) */
export async function downloadEncryptedBackup(key: string = DEFAULT_KEY): Promise<void> {
  const data = await exportDatabase()
  const json = JSON.stringify(data)
  // encodeURIComponent gère les accents/UTF-8 avant btoa
  const encrypted = btoa(unescape(encodeURIComponent(xorCipher(json, key))))
  const blob = new Blob([encrypted], { type: 'application/octet-stream' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  const date = new Date().toISOString().slice(0, 10)
  link.href = url
  link.download = `pos-backup-${date}.enc`
  link.click()
  URL.revokeObjectURL(url)
}

/** Déchiffre une sauvegarde chiffrée */
export function decryptBackup(encryptedText: string, key: string = DEFAULT_KEY): BackupData {
  const decrypted = xorCipher(decodeURIComponent(escape(atob(encryptedText))), key)
  const data = JSON.parse(decrypted)
  if (!validateBackup(data)) {
    throw new Error('Fichier invalide ou clé de déchiffrement incorrecte.')
  }
  return data
}

/** Restaure depuis une sauvegarde chiffrée */
export async function importEncryptedBackup(
  encryptedText: string,
  key: string = DEFAULT_KEY
): Promise<void> {
  const data = decryptBackup(encryptedText, key)
  await importDatabase(data)
}