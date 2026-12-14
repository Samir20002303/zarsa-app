import { useState, useMemo, useEffect } from 'react'
import { Search, Package, X, Grid3x3, List, AlertTriangle } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { Pagination } from '@/shared/components/Pagination'
import { usePagination } from '@/shared/hooks/usePagination'
import type { Product, Category, SaleUnit } from '@/shared/types'

import { formatStock } from '@/shared/lib/formatStock'
import { getQuantityMin } from '@/shared/lib/unitUtils'
import { calculatePriceFromFields, calculateQuantityFromAmount } from '@/shared/lib/calculatePrice'

type ViewMode = 'grid' | 'list'
const VIEW_MODE_KEY = 'pos-product-view'

interface ProductGridProps {
  products: Product[]
  categories: Category[]
  onAddProductWithUnit: (product: Product, saleUnit: SaleUnit, quantity: number) => void
}

export function ProductGrid({ products, categories, onAddProductWithUnit }: ProductGridProps) {
  const [search, setSearch] = useState('')
  const [filterCategory, setFilterCategory] = useState('')
  const [unitDialog, setUnitDialog] = useState<Product | null>(null)

  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    if (typeof localStorage === 'undefined') return 'grid'
    const saved = localStorage.getItem(VIEW_MODE_KEY)
    return saved === 'list' ? 'list' : 'grid'
  })

  useEffect(() => {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(VIEW_MODE_KEY, viewMode)
    }
  }, [viewMode])

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim()
    return products
      .filter((p) => p.isActive)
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

  const {
    currentPage, setPage, resetPage, pageSize, totalPages, totalItems,
    paginatedItems: paginatedProducts,
  } = usePagination(filtered, 20)

  useEffect(() => {
    resetPage()
  }, [search, filterCategory, resetPage])

  function handleProductClick(product: Product) {
    // ✅ Détection intelligente : est-ce un produit au poids ?
    const isWeight = product.saleType === 'weight' || ['kg', 'l'].includes(product.unit)
    const hasLot = product.lotSize && product.lotPrice && product.lotSize > 1
    
    // Ajout direct au panier UNIQUEMENT si :
    // - 1 seule unité de vente
    // - Pas de lot dégressif
    // - PAS au poids (car au poids il faut demander combien de kg !)
    if (product.saleUnits.length === 1 && !hasLot && !isWeight) {
      onAddProductWithUnit(product, product.saleUnits[0], 1)
      return
    }
    
    // Sinon, on ouvre le dialogue intelligent
    setUnitDialog(product)
  }

  function getStockAlert(product: Product): 'none' | 'low' | 'out' {
    if (product.stockQuantity === 0) return 'out'
    if (product.stockQuantity <= product.alertThreshold) return 'low'
    return 'none'
  }

  return (
    <div className="flex h-full flex-col space-y-3">
      {/* Filtres */}
      <div className="shrink-0 space-y-2">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher un produit..."
              className="w-full rounded-md border border-slate-300 py-2 pl-10 pr-3 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <div className="flex rounded-md border border-slate-300 bg-white">
            <button
              onClick={() => setViewMode('grid')}
              className={`px-2 py-1 transition-colors ${viewMode === 'grid' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-50'} rounded-l-md`}
            >
              <Grid3x3 className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-2 py-1 transition-colors ${viewMode === 'list' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-50'} rounded-r-md`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-1">
          <button
            onClick={() => setFilterCategory('')}
            className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${!filterCategory ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-700 hover:bg-slate-300'}`}
          >
            Toutes
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setFilterCategory(cat.id)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${filterCategory === cat.id ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-700 hover:bg-slate-300'}`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Grille de produits */}
      <div className="min-h-0 flex-1 overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="flex h-full items-center justify-center text-slate-400">
            <div className="text-center">
              <Package className="mx-auto h-12 w-12" />
              <p className="mt-2 text-sm">Aucun produit disponible</p>
            </div>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {paginatedProducts.map((p) => {
              const baseUnit = p.saleUnits.find((u) => u.factor === 1)
              return (
                <button
                  key={p.id}
                  onClick={() => handleProductClick(p)}
                  disabled={p.stockQuantity === 0}
                  className={`flex flex-col items-center rounded-lg border border-slate-200 bg-white p-2 text-center transition-all ${p.stockQuantity === 0 ? 'cursor-not-allowed opacity-50' : 'hover:border-blue-500 hover:shadow-md active:scale-95'}`}
                >
                  {p.imageBase64 ? (
                    <img src={p.imageBase64} alt={p.name} className="h-16 w-16 rounded object-cover" />
                  ) : (
                    <div className="flex h-16 w-16 items-center justify-center rounded bg-slate-100">
                      <Package className="h-6 w-6 text-slate-400" />
                    </div>
                  )}
                  <p className="mt-1 line-clamp-2 text-xs font-medium text-slate-900">{p.name}</p>
                  <p className="text-sm font-bold text-blue-600">
                    {(baseUnit?.price ?? p.sellingPrice).toLocaleString('fr-FR')} FC
                  </p>
                  <p className="text-xs text-slate-500">Stock: {formatStock(p.stockQuantity, p.unit)}</p>
                  
                  {getStockAlert(p) === 'low' && (
                    <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-orange-100 px-2 py-0.5 text-xs font-medium text-orange-700">
                      <AlertTriangle className="h-3 w-3" /> Stock bas
                    </span>
                  )}
                  {getStockAlert(p) === 'out' && (
                    <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
                      <AlertTriangle className="h-3 w-3" /> Rupture
                    </span>
                  )}
                  {p.saleUnits.length > 1 && (
                    <span className="mt-1 rounded-full bg-blue-100 px-2 py-0.5 text-xs text-blue-700">
                      {p.saleUnits.length} formats
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        ) : (
          <div className="space-y-1">
            {paginatedProducts.map((p) => {
              const baseUnit = p.saleUnits.find((u) => u.factor === 1)
              return (
                <button
                  key={p.id}
                  onClick={() => handleProductClick(p)}
                  disabled={p.stockQuantity === 0}
                  className={`flex w-full items-center gap-3 rounded-md border border-slate-200 bg-white p-2 text-left transition-all ${p.stockQuantity === 0 ? 'cursor-not-allowed opacity-50' : 'hover:border-blue-500 hover:shadow-sm active:scale-[0.99]'}`}
                >
                  {p.imageBase64 ? (
                    <img src={p.imageBase64} alt={p.name} className="h-10 w-10 shrink-0 rounded object-cover" />
                  ) : (
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded bg-slate-100">
                      <Package className="h-5 w-5 text-slate-400" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-900">
                      {p.name}
                      {p.saleUnits.length > 1 && (
                        <span className="ml-2 rounded-full bg-blue-100 px-2 py-0.5 text-xs text-blue-700">{p.saleUnits.length} formats</span>
                      )}
                    </p>
                    <p className="text-xs text-slate-500">{p.sku ?? 'Sans SKU'} · Stock: {p.stockQuantity} {p.unit}</p>
                    {getStockAlert(p) === 'low' && (
                      <span className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-orange-100 px-2 py-0.5 text-xs font-medium text-orange-700">
                        <AlertTriangle className="h-3 w-3" /> Stock bas
                      </span>
                    )}
                    {getStockAlert(p) === 'out' && (
                      <span className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
                        <AlertTriangle className="h-3 w-3" /> Rupture
                      </span>
                    )}
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-bold text-blue-600">
                      {(baseUnit?.price ?? p.sellingPrice).toLocaleString('fr-FR')} FC
                    </p>
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <div className="shrink-0">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            pageSize={pageSize}
            onPageChange={setPage}
          />
        </div>
      )}

      {unitDialog && (
        <UnitChoiceDialog
          product={unitDialog}
          onSelect={(saleUnit, quantity) => {
            onAddProductWithUnit(unitDialog, saleUnit, quantity)
            setUnitDialog(null)
          }}
          onClose={() => setUnitDialog(null)}
        />
      )}
    </div>
  )
}

// ✅ DIALOGUE INTELLIGENT (s'adapte au produit)
interface UnitChoiceDialogProps {
  product: Product
  onSelect: (saleUnit: SaleUnit, quantity: number) => void
  onClose: () => void
}

function UnitChoiceDialog({ product, onSelect, onClose }: UnitChoiceDialogProps) {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [mode, setMode] = useState<'quantity' | 'amount'>('quantity')
  const [quantity, setQuantity] = useState(1)
  const [amount, setAmount] = useState(0)

  // ✅ Analyse du type de produit
  const isWeight = product.saleType === 'weight' || ['kg', 'g', 'l', 'ml'].includes(product.unit)
  const hasMultipleFormats = product.saleUnits.length > 1
  const hasLot = product.lotSize && product.lotPrice && product.lotSize > 1

  const activeUnit = isWeight ? product.saleUnits[0] : product.saleUnits[selectedIndex]
  const unitPrice = activeUnit.price

  // ✅ Calcul du montant en fonction de la saisie (poids ou montant)
  // On utilise la fonction "calculateQuantityFromAmount" avec le 5ème paramètre `isWeight`
  const amountResult = calculateQuantityFromAmount(
    mode === 'quantity' ? quantity * unitPrice : amount,
    unitPrice,
    product.lotSize,
    product.lotPrice,
    isWeight
  )

  // Quantité effective (selon le mode)
  const effectiveQuantity = mode === 'quantity' ? quantity : amountResult.quantity
  const quantityInBaseUnit = effectiveQuantity * activeUnit.factor
  const canAdd = quantityInBaseUnit <= product.stockQuantity && effectiveQuantity > 0

  // ✅ Le total en mode quantité utilise la vraie formule de prix dégressif
  const totalPrice = mode === 'quantity'
    ? calculatePriceFromFields(quantity, unitPrice, product.lotSize, product.lotPrice)
    : amountResult.total

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-lg bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 p-4">
          <h2 className="text-lg font-semibold text-slate-900">Vendre {product.name}</h2>
          <button onClick={onClose} className="rounded p-1 hover:bg-slate-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-3 p-4">
          {/* ✅ 1. GESTION DES FORMATS (ou prix au kg) */}
          {isWeight ? (
            <div className="rounded-md bg-blue-50 p-3 text-sm text-blue-800">
              <span className="font-medium">Prix au {product.unit} : </span>
              {unitPrice.toLocaleString('fr-FR')} FC
            </div>
          ) : hasMultipleFormats ? (
            <>
              <p className="text-sm text-slate-600">Choisissez le format :</p>
              {product.saleUnits.map((unit, index) => (
                <label
                  key={index}
                  className={`flex cursor-pointer items-center justify-between rounded-md border p-3 ${
                    selectedIndex === index ? 'border-blue-500 bg-blue-50' : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="saleUnit"
                      checked={selectedIndex === index}
                      onChange={() => setSelectedIndex(index)}
                      className="h-4 w-4"
                    />
                    <div>
                      <p className="font-medium text-slate-900">{unit.name}</p>
                      <p className="text-xs text-slate-500">
                        {unit.factor === 1 ? 'Unité de base' : `= ${unit.factor} ${product.unit}`}
                      </p>
                    </div>
                  </div>
                  <p className="font-bold text-blue-600">{unit.price.toLocaleString('fr-FR')} FC</p>
                </label>
              ))}
            </>
          ) : null}

          {/* ✅ 2. TOGGLE QUANTITÉ / MONTANT */}
          {(hasLot || isWeight || hasMultipleFormats) && (
            <div className="flex rounded-md border border-slate-300 bg-white p-1 mt-2">
              <button
                type="button"
                onClick={() => setMode('quantity')}
                className={`flex-1 rounded px-3 py-1.5 text-sm font-medium transition-colors ${
                  mode === 'quantity' ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                Par {isWeight ? 'poids' : 'quantité'}
              </button>
              <button
                type="button"
                onClick={() => setMode('amount')}
                className={`flex-1 rounded px-3 py-1.5 text-sm font-medium transition-colors ${
                  mode === 'amount' ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                Par montant (FC)
              </button>
            </div>
          )}

          {/* ✅ 3. CHAMPS DE SAISIE */}
          {mode === 'quantity' ? (
            <div>
              <label className="block text-sm font-medium text-slate-700">
                {isWeight ? `Poids (${product.unit})` : 'Quantité'}
              </label>
              <Input
                type="number"
                min={isWeight ? 0.01 : getQuantityMin(product.unit)}
                step="0.01" // ✅ Toujours 0.01 pour autoriser les décimales partout
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="mt-1"
              />
              {activeUnit.factor > 1 && (
                <p className="mt-1 text-xs text-slate-500">
                  = {quantityInBaseUnit} {product.unit}
                </p>
              )}
            </div>
          ) : (
            <div>
              <label className="block text-sm font-medium text-slate-700">
                Montant du client (FC)
              </label>
              <Input
                type="number"
                min={0}
                step="1"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="mt-1"
                autoFocus
                placeholder="Ex: 1200"
              />
              {amount > 0 && amountResult.quantity > 0 && (
                <div className="mt-2 rounded-md bg-green-50 p-2 text-sm text-green-700">
                  → {isWeight ? amountResult.quantity.toFixed(2) : amountResult.quantity}{' '}
                  {isWeight ? product.unit : activeUnit.name}
                  {amountResult.bonus > 0 && (
                    <span className="ml-1 font-medium text-green-600">
                      (+{amountResult.bonus} offert{amountResult.bonus > 1 ? 's' : ''})
                    </span>
                  )}
                  {amountResult.remainder > 0 && (
                    <span className="ml-1 text-xs">
                      (reste {amountResult.remainder.toLocaleString('fr-FR')} FC)
                    </span>
                  )}
                </div>
              )}
              {amount > 0 && amountResult.quantity === 0 && (
                <p className="mt-2 text-sm text-red-600">
                  Montant insuffisant (min {unitPrice.toLocaleString('fr-FR')} FC)
                </p>
              )}
            </div>
          )}

          {!canAdd && effectiveQuantity > 0 && (
            <p className="text-xs text-red-600">
              Stock insuffisant ({product.stockQuantity} {product.unit} disponible)
            </p>
          )}

          <div className="flex justify-between border-t border-slate-200 pt-3">
            <span className="text-sm text-slate-600">Total</span>
            <span className="text-lg font-bold text-slate-900">
              {totalPrice.toLocaleString('fr-FR')} FC
            </span>
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-200 p-4">
          <Button variant="outline" onClick={onClose}>
            Annuler
          </Button>
          <Button
            onClick={() => {
              const finalQuantity = mode === 'quantity' ? quantity : amountResult.baseQuantity
              onSelect(activeUnit, finalQuantity)
            }}
            disabled={!canAdd || effectiveQuantity <= 0}
          >
            Ajouter au panier
          </Button>
        </div>
      </div>
    </div>
  )
}