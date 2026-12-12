import type { Amount, ID, ISODate } from './common'

export interface CashSession {
  id: ID
  openingAmount: Amount
  theoreticalAmount?: Amount
  actualAmount?: Amount
  discrepancy?: Amount
  cashSales?: Amount
  cashExpenses?: Amount
  openedAt: ISODate
  closedAt?: ISODate
  notes?: string
  refunds?: number
}

export type CashMovementType = 'in' | 'out'

export interface CashMovement {
  id: ID
  sessionId: ID
  type: CashMovementType
  amount: Amount
  reason: string
  createdAt: ISODate
}