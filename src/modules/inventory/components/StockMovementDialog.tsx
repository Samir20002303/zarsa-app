import { useState } from 'react'
import { Button } from '@/shared/components/ui/button'
import { applyStockChange } from '@/core/services/stockService'
import type { Product, StockMovementType } from '@/shared/types'
import { getQuantityStep, getQuantityMin } from '@/shared/lib/unitUtils'

interface StockMovementDialogProps {
  product: Product
  type: 'in' | 'out'
  onClose: () => void
  onSuccess: () => void
}



export function StockMovementDialog({ product, type, onClose, onSuccess }: StockMovementDialogProps) {
  const [quantity, setQuantity] = useState(1)
  const [reason, setReason] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const isIn = type === 'in'

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    if (quantity <= 0) {
      setError('La quantité doit être supérieure à zéro.')
      return
    }

    setSaving(true)
    try {
      await applyStockChange({
        productId: product.id,
        type: type as StockMovementType,
        quantity,
        reason: reason.trim() || (isIn ? 'Réapprovisionnement' : 'Sortie manuelle'),
      })
      onSuccess()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
        <h3 className="text-lg font-semibold text-slate-900">
          {isIn ? 'Entrée de stock' : 'Sortie de stock'}
        </h3>
        <p className="mt-1 text-sm text-slate-600">
          {product.name} — Stock actuel : {product.stockQuantity} {product.unit}
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <div>
            <label className="block text-sm font-medium text-slate-700">Quantité *</label>
            <input
              type="number"
              min={getQuantityMin(product.unit)}
              step={getQuantityStep(product.unit)}
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Raison</label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              placeholder={isIn ? 'Ex: Livraison fournisseur' : 'Ex: Casse, perte'}
            />
          </div>

          {error && (
            <div className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={saving}>
              Annuler
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Enregistrement...' : 'Valider'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}