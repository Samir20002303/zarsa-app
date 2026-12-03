import { useState } from 'react'
import { X } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import type { Product, SaleUnit } from '@/shared/types'

interface UnitChoiceDialogProps {
  product: Product
  onSelect: (saleUnit: SaleUnit, quantity: number) => void
  onClose: () => void
}

export function UnitChoiceDialog({ product, onSelect, onClose }: UnitChoiceDialogProps) {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [quantity, setQuantity] = useState(1)

  const selectedUnit = product.saleUnits[selectedIndex]
  const quantityInBaseUnit = quantity * selectedUnit.factor
  const canAdd = quantityInBaseUnit <= product.stockQuantity && quantity > 0

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-lg bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 p-4">
          <h2 className="text-lg font-semibold text-slate-900">
            Vendre {product.name}
          </h2>
          <button onClick={onClose} className="rounded p-1 hover:bg-slate-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-3 p-4">
          <p className="text-sm text-slate-600">Choisissez le format :</p>

          {product.saleUnits.map((unit, index) => (
            <label
              key={index}
              className={`flex cursor-pointer items-center justify-between rounded-md border p-3 ${
                selectedIndex === index
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-slate-200 hover:bg-slate-50'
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
                    {unit.factor === 1
                      ? 'Unité de base'
                      : `= ${unit.factor} ${product.unit}`}
                  </p>
                </div>
              </div>
              <p className="font-bold text-blue-600">
                {unit.price.toLocaleString('fr-FR')} FC
              </p>
            </label>
          ))}

          <div>
            <label className="block text-sm font-medium text-slate-700">
              Quantité
            </label>
            <Input
              type="number"
              min="0.001"
              step="0.001"
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className="mt-1"
            />
            {selectedUnit.factor > 1 && (
              <p className="mt-1 text-xs text-slate-500">
                = {quantityInBaseUnit} {product.unit}
              </p>
            )}
            {!canAdd && (
              <p className="mt-1 text-xs text-red-600">
                Stock insuffisant ({product.stockQuantity} {product.unit} disponible)
              </p>
            )}
          </div>

          <div className="flex justify-between border-t border-slate-200 pt-3">
            <span className="text-sm text-slate-600">Total</span>
            <span className="text-lg font-bold text-slate-900">
              {(quantity * selectedUnit.price).toLocaleString('fr-FR')} FC
            </span>
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-200 p-4">
          <Button variant="outline" onClick={onClose}>
            Annuler
          </Button>
          <Button
            onClick={() => onSelect(selectedUnit, quantity)}
            disabled={!canAdd}
          >
            Ajouter au panier
          </Button>
        </div>
      </div>
    </div>
  )
}