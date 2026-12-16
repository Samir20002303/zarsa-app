import { db } from '@/core/database'
import { generateId, now } from '@/core/database/helpers'
import type { CashSession } from '@/shared/types'
import { uploadBackupToDrive } from './googleDriveBackup'

interface CashSessionSummary {
  refunds: number
  cashSales: number
  cashExpenses: number
  cashIn: number
  cashOut: number
  theoreticalAmount: number
}

/**
 * Ouvre une nouvelle session de caisse.
 * Vérifie qu'aucune session n'est déjà ouverte.
 */
export async function openCashSession(openingAmount: number, notes?: string): Promise<CashSession> {
  if (openingAmount < 0) {
    throw new Error("Le montant d'ouverture ne peut pas être négatif.")
  }

  const all = await db.cashSessions.toArray()
  const existingOpen = all.find((s) => !s.closedAt)
  if (existingOpen) {
    throw new Error('Une session est déjà ouverte. Clôturez-la avant d\'en ouvrir une nouvelle.')
  }

  const session: CashSession = {
    id: generateId(),
    openingAmount,
    openedAt: now(),
    notes,
  }

  await db.cashSessions.add(session)
  return session
}

/**
 * Calcule le résumé d'une session : ventes cash, dépenses cash, solde théorique.
 */
export async function getSessionSummary(session: CashSession): Promise<CashSessionSummary> {
  const start = session.openedAt
  const end = session.closedAt ?? now()

  const startDate = start.slice(0, 10)
  const endDate = end.slice(0, 10)

  const sales = await db.sales.toArray()
  const cashSales = sales
    .filter(
      (s) =>
        s.paymentMethod === 'cash' &&
        !s.isCredit &&
        s.createdAt >= start &&
        s.createdAt <= end
    )
    .reduce((sum, s) => sum + s.total, 0)

  const expenses = await db.expenses.toArray()
  const cashExpenses = expenses
    .filter((e) => {
      if (e.paymentMethod !== 'cash') return false
      const expDate = e.date.slice(0, 10)
      return expDate >= startDate && expDate <= endDate
    })
    .reduce((sum, e) => sum + e.amount, 0)

  const movements = await db.cashMovements
    .where('sessionId')
    .equals(session.id)
    .toArray()

  // ✅ Remboursements séparés
  const refunds = movements
    .filter((m) => m.type === 'out' && m.reason?.includes('Remboursement'))
    .reduce((sum, m) => sum + m.amount, 0)

  const cashIn = movements
    .filter((m) => m.type === 'in')
    .reduce((s, m) => s + m.amount, 0)

  // ✅ cashOut = retraits manuels uniquement (hors remboursements)
  const cashOut = movements
    .filter((m) => m.type === 'out' && !m.reason?.includes('Remboursement'))
    .reduce((s, m) => s + m.amount, 0)

  // ✅ Calcul final avec remboursements soustraits séparément
  const theoreticalAmount =
    session.openingAmount +
    cashSales +
    cashIn -
    cashExpenses -
    cashOut -
    refunds

  return { cashSales, cashExpenses, cashIn, cashOut, refunds, theoreticalAmount }
}

/**
 * Clôture une session de caisse.
 * Enregistre le montant réellement compté et calcule l'écart.
 * Déclenche une sauvegarde Google Drive si un token est présent.
 */
export async function closeCashSession(
  sessionId: string,
  actualAmount: number,
  notes?: string
): Promise<CashSession> {
  if (actualAmount < 0) {
    throw new Error('Le montant compté ne peut pas être négatif.')
  }

  // ✅ Transaction atomique
  const closed = await db.transaction(
    'rw',
    db.cashSessions,
    db.sales,
    db.expenses,
    db.cashMovements,
    async () => {
      const session = await db.cashSessions.get(sessionId)
      if (!session) {
        throw new Error('Session introuvable.')
      }
      if (session.closedAt) {
        throw new Error('Cette session est déjà clôturée.')
      }

      const summary = await getSessionSummary(session)
      const discrepancy = actualAmount - summary.theoreticalAmount

      const closed: CashSession = {
        ...session,
        theoreticalAmount: summary.theoreticalAmount,
        actualAmount,
        discrepancy,
        cashSales: summary.cashSales,
        cashExpenses: summary.cashExpenses,
        refunds: summary.refunds,
        closedAt: now(),
        notes: notes
          ? session.notes
            ? session.notes + '\n' + notes
            : notes
          : session.notes,
      }

      await db.cashSessions.put(closed)
      return closed
    }
  )

  // ✅ Sauvegarde automatique APRÈS la clôture (hors transaction)
  const token = sessionStorage.getItem('google-drive-token')
  if (token !== null) {
    uploadBackupToDrive(token).catch((err) => {
      console.error('Sauvegarde Drive échouée:', err)
    })
  }

  return closed
}

/**
 * Récupère la session actuellement ouverte (s'il y en a une).
 */
export async function getOpenSession(): Promise<CashSession | undefined> {
  const all = await db.cashSessions.toArray()
  return all.find((s) => !s.closedAt)
}