import { useState, useCallback } from 'react'
import type { CartItem, Product } from '@/shared/types'

export function useCart() {
  const [items, setItems] = useState<CartItem[]>([])

  const addProduct = useCallback((product: Product) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.productId === product.id)
      if (existing) {
        // Vérifier qu'on ne dépasse pas le stock
        if (existing.quantity >= product.stockQuantity) return prev
        return prev.map((i) =>
          i.productId === product.id
            ? {
                ...i,
                quantity: i.quantity + 1,
                subtotal: (i.quantity + 1) * i.unitPrice,
              }
            : i
        )
      }
      return [
        ...prev,
        {
          productId: product.id,
          productName: product.name,
          unitPrice: product.sellingPrice,
          quantity: 1,
          subtotal: product.sellingPrice,
          imageBase64: product.imageBase64,
          unit: product.unit,
          availableStock: product.stockQuantity,
        },
      ]
    })
  }, [])

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((i) => i.productId !== productId))
      return
    }
    setItems((prev) =>
      prev.map((i) =>
        i.productId === productId
          ? {
              ...i,
              quantity: Math.min(quantity, i.availableStock),
              subtotal: Math.min(quantity, i.availableStock) * i.unitPrice,
            }
          : i
      )
    )
  }, [])

  const removeItem = useCallback((productId: string) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId))
  }, [])

  const clearCart = useCallback(() => {
    setItems([])
  }, [])

  const subtotal = items.reduce((sum, i) => sum + i.subtotal, 0)
  const total = subtotal // Pas de remise pour l'instant
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0)

  return {
    items,
    addProduct,
    updateQuantity,
    removeItem,
    clearCart,
    subtotal,
    total,
    itemCount,
  }
}