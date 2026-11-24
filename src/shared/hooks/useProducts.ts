import { db } from "@/core/database"
import { productsRepo } from "@/core/database/products"
import { useLiveQuery } from "dexie-react-hooks"

export function useProducts() {
    const products = useLiveQuery(async () => db.products.toArray(), [])

    return {
        products: products ?? [],
        isLoading: products === undefined,
        create: productsRepo.create,
        update: productsRepo.update,
        remove: productsRepo.remove,
    }
}