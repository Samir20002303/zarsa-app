import { Trash2, Plus, Minus, ShoppingCart } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import type { CartItem } from '@/shared/types'

interface CartProps {
  items: CartItem[]
  subtotal: number
  total: number
  itemCount: number
  onUpdateQuantity: (productId: string, unitSold: string, quantity: number) => void
  onRemove: (productId: string, unitSold: string) => void
  onClear: () => void
  onCheckout: () => void
  bonusCount?: number
}

export function Cart({
  items,
  subtotal,
  total,
  itemCount,
  bonusCount = 0,
  onUpdateQuantity,
  onRemove,
  onClear,
  onCheckout
}: CartProps) {
  return (
    <div className="flex h-full flex-col rounded-lg border border-slate-200 bg-white">
      {/* En-tête */}
      <div className="flex items-center justify-between border-b border-slate-200 p-3">
        <div className="flex items-center gap-2">
          <ShoppingCart className="h-5 w-5 text-slate-600" />
          <h2 className="font-semibold text-slate-900">
            Panier {itemCount > 0 && <span className="text-sm text-slate-500">({itemCount})</span>}
          </h2>
        </div>
        {items.length > 0 && (
          <button
            onClick={onClear}
            className="text-xs text-red-600 hover:underline"
          >
            Vider
          </button>
        )}
      </div>

      {/* Articles */}
      <div className="flex-1 overflow-y-auto p-3">
        {items.length === 0 ? (
          <div className="flex h-full items-center justify-center text-slate-400">
            <div className="text-center">
              <ShoppingCart className="mx-auto h-12 w-12" />
              <p className="mt-2 text-sm">Panier vide</p>
              <p className="text-xs">Cliquez sur un produit pour l'ajouter</p>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            {items.map((item) => {
              // ✅ Vérifier si on peut augmenter (stock en unités de base)
              const canIncrease = item.quantityInBaseUnit + item.unitFactor <= item.availableStock
              return (
                <div
                  key={`${item.productId}-${item.unitSold}`}
                  className="flex items-center gap-2 rounded-md border border-slate-200 p-2"
                >
                  {item.imageBase64 ? (
                    <img
                      src={item.imageBase64}
                      alt={item.productName}
                      className="h-10 w-10 rounded object-cover"
                    />
                  ) : (
                    <div className="h-10 w-10 rounded bg-slate-100" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-900">
                      {item.productName}
                    </p>
                    <p className="text-xs text-slate-500">
                      {item.unitSold} · {item.unitPrice.toLocaleString('fr-FR')} FC × {item.quantity}
                    </p>
                    {item.lotSize && item.lotPrice && item.quantity >= item.lotSize && (
                      <p className="text-xs font-medium text-green-600">
                        Prix dégressif appliqué
                      </p>
                    )}
                    {item.unitFactor > 1 && (
                      <p className="text-xs text-slate-400">
                        = {item.quantityInBaseUnit} {item.unit}
                      </p>
                    )}
                      {item.quantityToGive > item.quantity && (
                        <p className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
                          🎁 Donnez {item.quantityToGive}
                          <span className="text-green-600">
                            (+{item.quantityToGive - item.quantity} offert{item.quantityToGive - item.quantity > 1 ? 's' : ''})
                          </span>
                        </p>
                      
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onUpdateQuantity(item.productId, item.unitSold, item.quantity - 1)}
                      className="rounded border border-slate-300 p-1 hover:bg-slate-100"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-6 text-center text-sm font-medium">{item.quantity}</span>
                    <button
                      onClick={() => onUpdateQuantity(item.productId, item.unitSold, item.quantity + 1)}
                      disabled={!canIncrease}
                      className="rounded border border-slate-300 p-1 hover:bg-slate-100 disabled:opacity-50"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                    <button
                      onClick={() => onRemove(item.productId, item.unitSold)}
                      className="ml-1 rounded p-1 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Totaux */}
      <div className="border-t border-slate-200 p-3">
        <div className="space-y-1">
          <div className="flex justify-between text-sm text-slate-600">
            <span>Sous-total</span>
            <span>{subtotal.toLocaleString('fr-FR')} FC</span>
          </div>
          <div className="flex justify-between text-lg font-bold text-slate-900">
            <span>Total</span>
            <span className="text-blue-600">{total.toLocaleString('fr-FR')} FC</span>
          </div>
        </div>
        <Button
          className={`mt-3 w-full ${bonusCount > 0 ? 'bg-orange-500 hover:bg-orange-600' : ''}`}
          disabled={items.length === 0}
          size="lg"
          onClick={onCheckout}
        >
          {bonusCount > 0 ? (
            <>
              Encaisser · 🎁 {bonusCount} bonus
            </>
          ) : (
            'Encaisser'
          )}
        </Button>
      </div>
    </div>
  )
}