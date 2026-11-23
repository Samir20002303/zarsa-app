import type { Amount, ID, ISODate, PaymentMethod } from './common'

export interface Customer {
  id: ID
  name: string
  phone?: string
  email?: string
  address?: string
  balance: Amount
  notes?: string
  createdAt: ISODate
  updatedAt: ISODate
}

export type PaymentType = 'payment' | 'refund' | 'adjustment'

export interface Payment {
  id: ID
  customerId: ID
  saleId?: ID
  type: PaymentType
  amount: Amount
  paymentMethod: PaymentMethod
  notes?: string
  createdAt: ISODate
}