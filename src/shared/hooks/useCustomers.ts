import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/core/database'
import { customersRepo } from '@/core/database/customers'

export function useCustomers() {
  const customers = useLiveQuery(
    () => db.customers.orderBy('name').toArray(),
    []
  )

  return {
    customers: customers ?? [],
    isLoading: customers === undefined,
    create: customersRepo.create,
    update: customersRepo.update,
    remove: customersRepo.remove,
  }
}