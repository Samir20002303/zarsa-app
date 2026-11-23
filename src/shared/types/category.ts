import type { ID, ISODate } from './common'

export interface Category {
  id: ID
  name: string
  description?: string
  color?: string
  createdAt: ISODate
  updatedAt: ISODate
}