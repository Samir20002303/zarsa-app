import { db } from '@/core/database'
import { generateId, now } from '@/core/database/helpers'
import type { CashMovement, CashMovementType } from '@/shared/types'

export async function addCashMovement(
  sessionId: string,
  type: CashMovementType,
  amount: number,
  reason: string
): Promise<CashMovement> {
  if (amount <= 0) {
    throw new Error('Le montant doit être supérieur à zéro.')
  }

  const movement: CashMovement = {
    id: generateId(),
    sessionId,
    type,
    amount,
    reason,
    createdAt: now(),
  }

  await db.cashMovements.add(movement)
  return movement
}

export async function getCashMovements(sessionId: string): Promise<CashMovement[]> {
  return db.cashMovements.where('sessionId').equals(sessionId).toArray()
}