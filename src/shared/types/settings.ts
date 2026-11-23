import type { Currency, ID, ISODate } from './common'

export interface Settings {
  id: ID
  shopName: string
  shopAddress?: string
  shopPhone?: string
  shopEmail?: string
  currency: Currency
  pinCode?: string
  receiptFooter?: string
  logoBase64?: string
  createdAt: ISODate
  updatedAt: ISODate
}