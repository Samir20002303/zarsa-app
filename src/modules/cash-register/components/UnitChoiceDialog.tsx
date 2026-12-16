import { useState } from 'react'
import { X } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import type { Product, SaleUnit } from '@/shared/types'

import { getQuantityMin } from '@/shared/lib/unitUtils'
import { calculatePriceFromFields, calculateQuantityFromAmount } from '@/shared/lib/calculatePrice'

// ✅ DIALOGUE INTELLIGENT (s'adapte au produit)
interface UnitChoiceDialogProps {
  product: Product
  onSelect: (saleUnit: SaleUnit, quantity: number) => void
  onClose: () => void
}

export function UnitChoiceDialog({ product, onSelect, onClose }: UnitChoiceDialogProps) {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [mode, setMode] = useState<'quantity' | 'amount'>('quantity')
  const [quantity, setQuantity] = useState(1)
  const [amount, setAmount] = useState(0)

  // ✅ Analyse du type de produit
  const isWeight = product.saleType === 'weight' || ['kg', 'l'].includes(product.unit)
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