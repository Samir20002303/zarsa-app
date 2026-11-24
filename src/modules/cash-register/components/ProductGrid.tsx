import { useState, useMemo } from 'react'
import { Search, Package } from 'lucide-react'
import type { Product, Category } from '@/shared/types'

interface ProductGridProps {
  products: Product[]
  categories: Category[]
  onAddProduct: (product: Product) => void
}

export function ProductGrid({ products, categories, onAddProduct }: ProductGridProps) {
  const [search, setSearch] = useState('')
  const [filterCategory, setFilterCategory] = useState('')

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim()
    return products
      .filter((p) => p.isActive && p.stockQuantity > 0)
      .filter((p) => {
        const matchSearch =
          !q ||
          p.name.toLowerCase().includes(q) ||
          (p.sku ?? '').toLowerCase().includes(q) ||
          (p.barcode ?? '').toLowerCase().includes(q)
        const matchCat = !filterCategory || p.categoryId === filterCategory
        return matchSearch && matchCat
      })
  }, [products, search, filterCategory])

  return (
    <div className="flex h-full flex-col space-y-3">
      {/* Filtres */}
      <div className="space-y-2">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher un produit..."
            className="w-full rounded-md border border-slate-300 py-2 pl-10 pr-3 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
        <div className="flex flex-wrap gap-1">
          <button
            onClick={() => setFilterCategory('')}
            className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
              !filterCategory
                ? 'bg-blue-600 text-white'
                : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
            }`}
          >
            Toutes
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setFilterCategory(cat.id)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                filterCategory === cat.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Grille */}
      <div className="flex-1 overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="flex h-full items-center justify-center text-slate-400">
            <div className="text-center">
              <Package className="mx-auto h-12 w-12" />
              <p className="mt-2 text-sm">Aucun produit disponible</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {filtered.map((p) => (
              <button
                key={p.id}
                onClick={() => onAddProduct(p)}
                className="flex flex-col items-center rounded-lg border border-slate-200 bg-white p-2 text-center transition-all hover:border-blue-500 hover:shadow-md active:scale-95"
              >
                {p.imageBase64 ? (
                  <img
                    src={p.imageBase64}
                    alt={p.name}
                    className="h-16 w-16 rounded object-cover"
                  />
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded bg-slate-100">
                    <Package className="h-6 w-6 text-slate-400" />
                  </div>
                )}
                <p className="mt-1 line-clamp-2 text-xs font-medium text-slate-900">
                  {p.name}
                </p>
                <p className="text-sm font-bold text-blue-600">
                  {p.sellingPrice.toLocaleString('fr-FR')} FC
                </p>
                <p className="text-xs text-slate-500">
                  Stock: {p.stockQuantity}
                </p>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}