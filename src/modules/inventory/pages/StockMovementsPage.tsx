import { useState, useMemo, useEffect, useCallback } from 'react'
import {
  ArrowDownCircle,
  ArrowUpCircle,
  ShoppingCart, 
  Download,
  Search,
} from 'lucide-react'
import { useStockMovements } from '@/shared/hooks/useStockMovements'
import { useProducts } from '@/shared/hooks/useProducts'
import { usePagination } from '@/shared/hooks/usePagination'
import { Pagination } from '@/shared/components/Pagination'
import { Button } from '@/shared/components/ui/button'
import { downloadCSV } from '@/shared/lib/exportUtils'
import type { StockMovement, StockMovementType } from '@/shared/types'

const TYPE_CONFIG: Partial<
  Record<
    StockMovementType,
    { label: string; color: string; icon: typeof ArrowDownCircle; isIncoming: boolean }
  >
> = {
  in: {
    label: 'Entrée',
    color: 'bg-green-100 text-green-700',
    icon: ArrowDownCircle,
    isIncoming: true,
  },
  out: {
    label: 'Sortie',
    color: 'bg-red-100 text-red-700',
    icon: ArrowUpCircle,
    isIncoming: false,
  },
  sale: {
    label: 'Vente',
    color: 'bg-purple-100 text-purple-700',
    icon: ShoppingCart,
    isIncoming: false,
  },
}

const DEFAULT_TYPE_CONFIG = {
  label: 'Inconnu',
  color: 'bg-slate-100 text-slate-700',
  icon: ArrowDownCircle,
  isIncoming: false,
}

function getTypeConfig(type: StockMovementType) {
  return TYPE_CONFIG[type] ?? DEFAULT_TYPE_CONFIG
}

const TYPE_OPTIONS: { value: StockMovementType | ''; label: string }[] = [
  { value: '', label: 'Tous les types' },
  { value: 'in', label: 'Entrées' },
  { value: 'out', label: 'Sorties' },
  { value: 'sale', label: 'Ventes' },
//   { value: 'adjustment', label: 'Ajustements' },
//   { value: 'return', label: 'Retours' },
]

export function StockMovementsPage() {
  const { movements, isLoading } = useStockMovements()
  const { products } = useProducts()

  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState<StockMovementType | ''>('')
  const [filterProduct, setFilterProduct] = useState('')
  const [filterMonth, setFilterMonth] = useState('')

  // Map productId → nom
  const productMap = useMemo(() => {
    const map = new Map<string, string>()
    for (const p of products) map.set(p.id, p.name)
    return map
  }, [products])

  const productName = useCallback(
    (id: string) => productMap.get(id) ?? 'Produit supprimé',
    [productMap], 
  )

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim()
    return movements.filter((m) => {
        const matchSearch =
        !q ||
        productName(m.productId).toLowerCase().includes(q) ||
        (m.reason ?? '').toLowerCase().includes(q)
        const matchType = !filterType || m.type === filterType
        const matchProduct = !filterProduct || m.productId === filterProduct
        const matchMonth = !filterMonth || m.createdAt.slice(0, 7) === filterMonth
        return matchSearch && matchType && matchProduct && matchMonth
    })
    }, [movements, search, filterType, filterProduct, filterMonth, productName])

  const stats = useMemo(() => {
    let totalIn = 0
    let totalOut = 0
    for (const m of filtered) {
        if (m.type === 'in') totalIn += m.quantity
        else if (m.type === 'out' || m.type === 'sale') totalOut += m.quantity
    }
    return { totalIn, totalOut, count: filtered.length }
  }, [filtered])

  const {
    currentPage,
    setPage,
    resetPage,
    pageSize,
    totalPages,
    totalItems,
    paginatedItems: paginatedMovements,
  } = usePagination(filtered, 20)

  useEffect(() => {
    resetPage()
  }, [search, filterType, filterProduct, filterMonth, resetPage])

  function handleExport() {
    const rows = filtered.map((m) => ({
      Date: new Date(m.createdAt).toLocaleString('fr-FR'),
      Produit: productName(m.productId),
      Type: getTypeConfig(m.type).label,
      Quantité: m.quantity,
      'Stock avant': m.quantityBefore,
      'Stock après': m.quantityAfter,
      Motif: m.reason ?? '',
      'N° vente': m.saleId ?? '',
    }))
    downloadCSV('mouvements-stock.csv', rows)
  }

  if (isLoading) {
    return <div className="p-6 text-slate-500">Chargement...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Mouvements de stock
          </h1>
          <p className="mt-2 text-slate-600">
            Historique complet des entrées, sorties, ventes et ajustements.
          </p>
        </div>
        <Button variant="outline" onClick={handleExport} disabled={filtered.length === 0}>
          <Download className="mr-2 h-4 w-4" />
          Export CSV
        </Button>
      </div>

      {/* KPI */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-lg border border-green-200 bg-green-50 p-4">
          <p className="text-sm text-green-600">Entrées</p>
          <p className="mt-1 text-2xl font-bold text-green-700">
            +{stats.totalIn.toLocaleString('fr-FR')}
          </p>
        </div>
        <div className="rounded-lg border border-red-200 bg-red-50 p-4">
          <p className="text-sm text-red-600">Sorties</p>
          <p className="mt-1 text-2xl font-bold text-red-700">
            −{stats.totalOut.toLocaleString('fr-FR')}
          </p>
        </div>
        {/* <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
          <p className="text-sm text-blue-600">Ajustements</p>
          <p className="mt-1 text-2xl font-bold text-blue-700">{stats.totalAdj}</p>
        </div> */}
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-sm text-slate-500">Mouvements</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{stats.count}</p>
        </div>
      </div>

      {/* Filtres */}
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        <div className="relative flex-1 sm:min-w-60">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher (produit, motif)..."
            className="w-full rounded-md border border-slate-300 py-2 pl-10 pr-3 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value as StockMovementType | '')}
          className="rounded-md border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
          {TYPE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <select
          value={filterProduct}
          onChange={(e) => setFilterProduct(e.target.value)}
          className="rounded-md border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
          <option value="">Tous les produits</option>
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        <input
          type="month"
          value={filterMonth}
          onChange={(e) => setFilterMonth(e.target.value)}
          className="rounded-md border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
        {(search || filterType || filterProduct || filterMonth) && (
          <Button
            variant="outline"
            onClick={() => {
              setSearch('')
              setFilterType('')
              setFilterProduct('')
              setFilterMonth('')
            }}
          >
            Réinitialiser
          </Button>
        )}
      </div>

      {/* État vide */}
      {filtered.length === 0 && (
        <div className="rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 p-12 text-center">
          <p className="text-slate-500">
            {movements.length === 0
              ? "Aucun mouvement de stock pour l'instant."
              : 'Aucun mouvement ne correspond aux filtres.'}
          </p>
        </div>
      )}

      {filtered.length > 0 && (
        <>
          {/* Vue mobile : cartes */}
          <div className="space-y-2 lg:hidden">
            {paginatedMovements.map((m) => (
              <MovementCard key={m.id} movement={m} productName={productName(m.productId)} />
            ))}
          </div>

          {/* Vue desktop : tableau */}
          <div className="hidden overflow-x-auto rounded-lg border border-slate-200 bg-white lg:block">
            <table className="w-full">
              <thead className="bg-slate-50 text-left text-sm font-medium text-slate-600">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Produit</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3 text-right">Quantité</th>
                  <th className="px-4 py-3 text-right">Avant → Après</th>
                  <th className="px-4 py-3">Motif</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {paginatedMovements.map((m) => {
                  const config = getTypeConfig(m.type)
                  const Icon = config.icon
                  const sign = config.isIncoming ? '+' : '−'
                  return (
                    <tr key={m.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 text-sm text-slate-600">
                        {new Date(m.createdAt).toLocaleString('fr-FR')}
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {productName(m.productId)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={
                            'inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ' +
                            config.color
                          }
                        >
                          <Icon className="h-3 w-3" />
                          {config.label}
                        </span>
                      </td>
                      <td
                        className={
                          'px-4 py-3 text-right font-medium ' +
                          (config.isIncoming ? 'text-green-600' : 'text-red-600')
                        }
                      >
                        {sign}
                        {m.quantity}
                      </td>
                      <td className="px-4 py-3 text-right text-sm text-slate-600">
                        {m.quantityBefore} → {m.quantityAfter}
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-600">
                        {m.reason ?? '—'}
                        {m.saleId && (
                          <span className="ml-2 rounded bg-purple-50 px-1.5 py-0.5 text-xs text-purple-700">
                            Vente
                          </span>
                        )}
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
    </div>
  )
}

function MovementCard({
  movement: m,
  productName,
}: {
  movement: StockMovement
  productName: string
}) {
  const config = getTypeConfig(m.type)
  const Icon = config.icon
  const sign = config.isIncoming ? '+' : '−'
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium text-slate-900">{productName}</p>
          <p className="text-xs text-slate-500">
            {new Date(m.createdAt).toLocaleString('fr-FR')}
          </p>
          <div className="mt-1 flex items-center gap-2">
            <span
              className={
                'inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ' +
                config.color
              }
            >
              <Icon className="h-3 w-3" />
              {config.label}
            </span>
            <span
              className={
                'text-sm font-bold ' +
                (config.isIncoming ? 'text-green-600' : 'text-red-600')
              }
            >
              {sign}
              {m.quantity}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Stock : {m.quantityBefore} → {m.quantityAfter}
          </p>
          {m.reason && <p className="mt-1 text-xs text-slate-600">{m.reason}</p>}
        </div>
      </div>
    </div>
  )
}