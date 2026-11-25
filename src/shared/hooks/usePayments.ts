import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/core/database'
import { paymentsRepo } from '@/core/database/customers'

export function usePayments(customerId?: string) {
  const payments = useLiveQuery(
    () =>
      customerId
        ? db.payments.where('customerId').equals(customerId).reverse().sortBy('createdAt')
        : db.payments.orderBy('createdAt').reverse().toArray(),
    [customerId]
  )

  return {
    payments: payments ?? [],
    isLoading: payments === undefined,
    create: paymentsRepo.create,
  }
}