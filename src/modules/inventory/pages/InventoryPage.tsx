import { useState, useMemo } from 'react'
import { ArrowDownCircle, ArrowUpCircle, AlertTriangle, Package } from 'lucide-react'
import { useProducts } from '@/shared/hooks/useProducts'
import { Button } from '@/shared/components/ui/button'
import { StockMovementDialog } from '../components/StockMovementDialog'
import type { Product } from '@/shared/types'

export function InventoryPage() {
  const { products, isLoading } = useProducts()
  const [dialog, setDialog] = useState<{ product: Product; type: 'in' | 'out' } | null>(null)

  const stats = useMemo(() => {
    let purchaseValue = 0
    let sellingValue = 0
    let outOfStock = 0
    let lowStock = 0

    for (const p of products) {
      purchaseValue += p.purchasePrice * p.stockQuantity
      // Valeur de vente : utiliser le prix de l'unité de base
      const baseUnit = p.saleUnits.find((u) => u.factor === 1)
      const sellingPrice = baseUnit?.price ?? p.sellingPrice
      sellingValue += sellingPrice * p.stockQuantity
      if (p.stockQuantity === 0) outOfStock++
      else if (p.stockQuantity <= p.alertThreshold) lowStock++
    }

    return { purchaseValue, sellingValue, outOfStock, lowStock, total: products.length }
  }, [products])

  function getStatus(p: Product) {
    if (p.stockQuantity === 0) return { label: 'Rupture', color: 'bg-red-100 text-red-700' }
    if (p.stockQuantity <= p.alertThreshold) return { label: 'Stock bas', color: 'bg-orange-100 text-orange-700' }
    return { label: 'OK', color: 'bg-green-100 text-green-700' }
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

      {products.length === 0 && (
        <div className="rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 p-12 text-center">
          <Package className="mx-auto h-12 w-12 text-slate-400" />
          <p className="mt-4 text-slate-500">
            Aucun produit. Ajoutez des produits pour gérer le stock.
          </p>
        </div>
      )}

      {products.length > 0 && (
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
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
              {products.map((p) => {
                const status = getStatus(p)
                // ✅ Trouver l'unité de vente la plus grande (hors unité de base)
                const largestUnit = p.saleUnits
                  .filter((u) => u.factor > 1)
                  .sort((a, b) => b.factor - a.factor)[0]
                const equivalent = largestUnit && p.stockQuantity >= largestUnit.factor
                  ? Math.floor(p.stockQuantity / largestUnit.factor)
                  : 0

                return (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {p.imageBase64 ? (
                          <img src={p.imageBase64} alt={p.name} className="h-10 w-10 rounded object-cover" />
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
                      {p.stockQuantity} {p.unit}
                    </td>
                    <td className="px-4 py-3 text-right text-slate-500">
                      {largestUnit && equivalent > 0
                        ? `${equivalent} × ${largestUnit.name}`
                        : '—'}
                    </td>
                    <td className="px-4 py-3 text-right text-slate-500">{p.alertThreshold}</td>
                    <td className="px-4 py-3">
                      <span className={'inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ' + status.color}>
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