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
}