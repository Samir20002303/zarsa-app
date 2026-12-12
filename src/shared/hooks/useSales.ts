import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/core/database'
import { cancelSale, createSale } from '@/core/services/saleService'

export function useSales() {
  const sales = useLiveQuery(
    () => db.sales.orderBy('createdAt').reverse().toArray(),
    []
  )

  return {
    sales: sales ?? [],
    isLoading: sales === undefined,
    createSale,
    cancelSale,
  }
}