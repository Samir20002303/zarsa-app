import { db } from './index'
import { generateId, now } from './helpers'

const DEFAULT_EXPENSE_CATEGORIES = [
  { name: 'Loyer', color: '#ef4444', description: 'Loyer du local commercial' },
  { name: 'Salaires', color: '#f59e0b', description: 'Salaires des employés' },
  { name: 'Électricité', color: '#eab308', description: 'Factures d\'électricité' },
  { name: 'Eau', color: '#3b82f6', description: 'Factures d\'eau' },
  { name: 'Transport', color: '#8b5cf6', description: 'Frais de transport' },
  { name: 'Fournitures', color: '#10b981', description: 'Fournitures de bureau' },
  { name: 'Autre', color: '#6b7280', description: 'Autres dépenses' },
]

/**
 * Initialise les catégories de dépenses par défaut si la table est vide.
 * À appeler au démarrage de l'application.
 */
export async function seedExpenseCategories(): Promise<void> {
  const count = await db.expenseCategories.count()
  if (count > 0) return

  const categories = DEFAULT_EXPENSE_CATEGORIES.map((c) => ({
    id: generateId(),
    name: c.name,
    description: c.description,
    color: c.color,
    createdAt: now(),
    updatedAt: now(),
  }))

  await db.expenseCategories.bulkAdd(categories)
}