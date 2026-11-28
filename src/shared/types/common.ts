export type ID = string
export type ISODate = string
export type Amount = number
export type Currency = 'EUR' | 'FC'
export type PaymentMethod = 'cash' | 'card' | 'mobile' | 'credit'
export type SyncStatus = 'pending' | 'synced' | 'conflict'

export type SaleType = 'unit' | 'weight' 

export interface SaleUnit {
  name: string
  factor: number
  price: Amount
}