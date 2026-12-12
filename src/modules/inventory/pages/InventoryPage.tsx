import { useState, useMemo, useEffect } from 'react'
import { ArrowDownCircle, ArrowUpCircle, AlertTriangle, Package, Search } from 'lucide-react'
import { useProducts } from '@/shared/hooks/useProducts'
import { Button } from '@/shared/components/ui/button'
import { Pagination } from '@/shared/components/Pagination'
import { usePagination } from '@/shared/hooks/usePagination'
import { StockMovementDialog } from '../components/StockMovementDialog'
import type { Product } from '@/shared/types'
import { formatStock } from '@/shared/lib/formatStock'

export function InventoryPage() {
  const { products, isLoading } = useProducts()
  const [dialog, setDialog] = useState<{ product: Product; type: 'in' | 'out' } | null>(null)
  const [search, setSearch] = useState('')

  type StockFilter = 'all' | 'low' | 'out'
  const [stockFilter, setStockFilter] = useState<StockFilter>('all')

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim()
    return products
      .filter((p) => p.isActive)
      .filter((p) => {
        // ✅ Filtre statut stock
        if (stockFilter === 'out' && p.stockQuantity !== 0) return false
        if (stockFilter === 'low' && (p.stockQuantity === 0 || p.stockQuantity > p.alertThreshold)) return false

        const matchSearch =
          !q ||
          p.name.toLowerCase().includes(q) ||
          (p.sku ?? '').toLowerCase().includes(q) ||
          (p.barcode ?? '').toLowerCase().includes(q)
        return matchSearch
      })
  }, [products, search, stockFilter])

  const stats = useMemo(() => {
    let purchaseValue = 0
    let sellingValue = 0
    let outOfStock = 0
    let lowStock = 0

    for (const p of products) {
      purchaseValue += p.purchasePrice * p.stockQuantity
      const baseUnit = p.saleUnits.find((u) => u.factor === 1)
      const sellingPrice = baseUnit?.price ?? p.sellingPrice
      sellingValue += sellingPrice * p.stockQuantity
      if (p.stockQuantity === 0) outOfStock++
      else if (p.stockQuantity <= p.alertThreshold) lowStock++
    }

    return { purchaseValue, sellingValue, outOfStock, lowStock, total: products.length }
  }, [products])

  const {
    currentPage,
    setPage,
    resetPage,
    pageSize,
    totalPages,
    totalItems,
    paginatedItems: paginatedProducts,
  } = usePagination(filtered, 15)

  useEffect(() => {
    resetPage()
  }, [search, products.length, stockFilter, resetPage])

  function getStatus(p: Product) {
    if (p.stockQuantity === 0) return { label: 'Rupture', color: 'bg-red-100 text-red-700' }
    if (p.stockQuantity <= p.alertThreshold) return { label: 'Stock bas', color: 'bg-orange-100 text-orange-700' }
    return { label: 'OK', color: 'bg-green-100 text-green-700' }
  }

  function getEquivalent(p: Product) {
    const largestUnit = p.saleUnits
      .filter((u) => u.factor > 1)
      .sort((a, b) => b.factor - a.factor)[0]
    if (!largestUnit || p.stockQuantity < largestUnit.factor) return null
    return {
      quantity: Math.floor(p.stockQuantity / largestUnit.factor),
      unitName: largestUnit.name,
    }
  }

  if (isLoading) {
    return <div className="p-6 text-slate-500">Chargement...</div>
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Stock</h1>
        <p className="mt-2 text-slate-600">
          Suivez les entrées et sorties de marchandises.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-sm text-slate-500">Valeur d'achat</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {stats.purchaseValue.toLocaleString('fr-FR')} FC
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-sm text-slate-500">Valeur de vente</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {stats.sellingValue.toLocaleString('fr-FR')} FC
          </p>
        </div>
        <div className="rounded-lg border border-orange-200 bg-orange-50 p-4">
          <p className="text-sm text-orange-600">Stock bas</p>
          <p className="mt-1 text-2xl font-bold text-orange-700">{stats.lowStock}</p>
        </div>
        <div className="rounded-lg border border-red-200 bg-red-50 p-4">
          <p className="text-sm text-red-600">Ruptures</p>
          <p className="mt-1 text-2xl font-bold text-red-700">{stats.outOfStock}</p>
        </div>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par nom, SKU ou code-barres..."
            className="w-full rounded-md border border-slate-300 py-2 pl-10 pr-3 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        {/* ✅ Filtres statut */}
        <div className="flex rounded-md border border-slate-300 bg-white p-1">
          <button
            onClick={() => setStockFilter('all')}
            className={`rounded px-3 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
              stockFilter === 'all'
                ? 'bg-blue-600 text-white'
                : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            Tous
          </button>
          <button
            onClick={() => setStockFilter('low')}
            className={`rounded px-3 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
              stockFilter === 'low'
                ? 'bg-orange-500 text-white'
                : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            Stock bas
          </button>
          <button
            onClick={() => setStockFilter('out')}
            className={`rounded px-3 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
              stockFilter === 'out'
                ? 'bg-red-600 text-white'
                : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            Rupture
          </button>
        </div>
      </div>

      {products.length === 0 && (
        <div className="rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 p-12 text-center">
          <Package className="mx-auto h-12 w-12 text-slate-400" />
          <p className="mt-4 text-slate-500">
            Aucun produit. Ajoutez des produits pour gérer le stock.
          </p>
        </div>
      )}

      {products.length > 0 && (
        <>
          {/* Vue mobile : cartes */}
          <div className="space-y-2 lg:hidden">
            {paginatedProducts.map((p) => {
              const status = getStatus(p)
              const eq = getEquivalent(p)
              return (
                <div
                  key={p.id}
                  className="rounded-lg border border-slate-200 bg-white p-3"
                >
                  <div className="flex items-start gap-3">
                    {p.imageBase64 ? (
                      <img
                        src={p.imageBase64}
                        alt={p.name}
                        className="h-14 w-14 shrink-0 rounded object-cover"
                      />
                    ) : (
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded bg-slate-100">
                        <Package className="h-5 w-5 text-slate-400" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-slate-900">{p.name}</p>
                      <p className="text-xs text-slate-500">
                        Stock : {formatStock(p.stockQuantity, p.unit)}
                        {eq && ` · ${eq.quantity} × ${eq.unitName}`}
                      </p>
                      <div className="mt-1 flex items-center justify-between">
                        <span
                          className={
                            'inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ' +
                            status.color
                          }
                        >
                          {status.label !== 'OK' && <AlertTriangle className="h-3 w-3" />}
                          {status.label}
                        </span>
                        <span className="text-xs text-slate-500">
                          Seuil : {p.alertThreshold}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="mt-2 flex justify-end gap-1">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setDialog({ product: p, type: 'in' })}
                      title="Entrée de stock"
                    >
                      <ArrowDownCircle className="h-4 w-4 text-green-600" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setDialog({ product: p, type: 'out' })}
                      title="Sortie de stock"
                    >
                      <ArrowUpCircle className="h-4 w-4 text-red-600" />
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Vue desktop : tableau */}
          <div className="hidden overflow-x-auto rounded-lg border border-slate-200 bg-white lg:block">
            <table className="w-full">
              <thead className="bg-slate-50 text-left text-sm font-medium text-slate-600">
                <tr>
                  <th className="px-4 py-3">Produit</th>
                  <th className="px-4 py-3 text-right">Stock</th>
                  <th className="px-4 py-3 text-right">Équivalent</th>
                  <th className="px-4 py-3 text-right">Seuil</th>
                  <th className="px-4 py-3">Statut</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {paginatedProducts.map((p) => {
                  const status = getStatus(p)
                  const eq = getEquivalent(p)
                  return (
                    <tr key={p.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {p.imageBase64 ? (
                            <img
                              src={p.imageBase64}
                              alt={p.name}
                              className="h-10 w-10 rounded object-cover"
                            />
                          ) : (
                            <div className="flex h-10 w-10 items-center justify-center rounded bg-slate-100">
                              <Package className="h-5 w-5 text-slate-400" />
                            </div>
                          )}
                          <div>
                            <span className="font-medium text-slate-900">{p.name}</span>
                            {p.saleUnits.length > 1 && (
                              <span className="ml-2 rounded-full bg-blue-100 px-2 py-0.5 text-xs text-blue-700">
                                {p.saleUnits.length} formats
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-slate-900">
                        {formatStock(p.stockQuantity, p.unit)}
                      </td>
                      <td className="px-4 py-3 text-right text-slate-500">
                        {eq ? `${eq.quantity} × ${eq.unitName}` : '—'}
                      </td>
                      <td className="px-4 py-3 text-right text-slate-500">
                        {p.alertThreshold}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={
                            'inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ' +
                            status.color
                          }
                        >
                          {status.label !== 'OK' && <AlertTriangle className="h-3 w-3" />}
                          {status.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setDialog({ product: p, type: 'in' })}
                            title="Entrée de stock"
                          >
                            <ArrowDownCircle className="h-4 w-4 text-green-600" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setDialog({ product: p, type: 'out' })}
                            title="Sortie de stock"
                          >
                            <ArrowUpCircle className="h-4 w-4 text-red-600" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination commune */}
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            pageSize={pageSize}
            onPageChange={setPage}
          />
        </>
      )}

      {dialog && (
        <StockMovementDialog
          product={dialog.product}
          type={dialog.type}
          onClose={() => setDialog(null)}
          onSuccess={() => setDialog(null)}
        />
      )}
    </div>
  )
}