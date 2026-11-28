import { useState, useCallback } from 'react'
import type { CartItem, Product, SaleUnit } from '@/shared/types'

export function useCart() {
  const [items, setItems] = useState<CartItem[]>([])

  // ✅ Ajouter un produit avec une unité de vente spécifique
  const addProductWithUnit = useCallback((product: Product, saleUnit: SaleUnit, quantity: number = 1) => {
    setItems((prev) => {
      // Chercher un article existant avec le même produit ET la même unité
      const existing = prev.find(
        (i) => i.productId === product.id && i.unitSold === saleUnit.name
      )

      const quantityInBaseUnit = quantity * saleUnit.factor

      if (existing) {
        // Vérifier qu'on ne dépasse pas le stock
        const newQuantity = existing.quantity + quantity
        const newQuantityInBaseUnit = newQuantity * saleUnit.factor
        if (newQuantityInBaseUnit > product.stockQuantity) return prev

        return prev.map((i) =>
          i.productId === product.id && i.unitSold === saleUnit.name
            ? {
                ...i,
                quantity: newQuantity,
                subtotal: newQuantity * saleUnit.price,
                quantityInBaseUnit: newQuantityInBaseUnit,
              }
            : i
        )
      }

      // Vérifier le stock pour un nouvel article
      if (quantityInBaseUnit > product.stockQuantity) return prev

      return [
        ...prev,
        {
          productId: product.id,
          productName: product.name,
          unitPrice: saleUnit.price,
          quantity,
          subtotal: quantity * saleUnit.price,
          imageBase64: product.imageBase64,
          unit: product.unit,
          availableStock: product.stockQuantity,
          unitSold: saleUnit.name,
          unitFactor: saleUnit.factor,
          quantityInBaseUnit,
        },
      ]
    })
  }, [])

  // ✅ Garder addProduct pour compatibilité (utilise l'unité de base)
  const addProduct = useCallback((product: Product) => {
    const baseUnit = product.saleUnits.find((u) => u.factor === 1) ?? product.saleUnits[0]
    if (baseUnit) {
      addProductWithUnit(product, baseUnit, 1)
    }
  }, [addProductWithUnit])

  const updateQuantity = useCallback((productId: string, unitSold: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((i) => !(i.productId === productId && i.unitSold === unitSold)))
      return
    }
    setItems((prev) =>
      prev.map((i) => {
        if (i.productId !== productId || i.unitSold !== unitSold) return i
        // Vérifier le stock en unités de base
        const newQuantityInBaseUnit = quantity * i.unitFactor
        if (newQuantityInBaseUnit > i.availableStock) return i
        return {
          ...i,
          quantity,
          subtotal: quantity * i.unitPrice,
          quantityInBaseUnit: newQuantityInBaseUnit,
        }
      })
    )
  }, [])

  const removeItem = useCallback((productId: string, unitSold: string) => {
    setItems((prev) => prev.filter((i) => !(i.productId === productId && i.unitSold === unitSold)))
  }, [])

  const clearCart = useCallback(() => {
    setItems([])
  }, [])

  const subtotal = items.reduce((sum, i) => sum + i.subtotal, 0)
  const total = subtotal
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0)

  return {
    items,
    addProduct,
    addProductWithUnit,
    updateQuantity,
    removeItem,
    clearCart,
    subtotal,
    total,
    itemCount,
  }
}