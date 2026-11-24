import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/core/database";
import { categoriesRepo } from "@/core/database/categories";

export function useCategories() {
  const categories = useLiveQuery(async () => db.categories.toArray(), [])

  return {
    categories: categories ?? [],
    isLoading: categories === undefined,
    create: categoriesRepo.create,
    update: categoriesRepo.update,
    remove: categoriesRepo.remove,
  }

}