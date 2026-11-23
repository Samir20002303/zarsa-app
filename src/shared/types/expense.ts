import type { Amount, ID, ISODate, PaymentMethod } from './common'

export interface ExpenseCategory {
  id: ID
  name: string
  description?: string
  color?: string
  createdAt: ISODate
  updatedAt: ISODate
}

export interface Expense {
  id: ID
  categoryId: ID
  label: string
  amount: Amount
  paymentMethod: PaymentMethod
  date: ISODate
  notes?: string
  createdAt: ISODate
  updatedAt: ISODate
}