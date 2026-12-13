import { useState, useCallback } from 'react'
import type { CartItem, Product, SaleUnit } from '@/shared/types'
import {
  calculatePrice,
  calculatePriceFromFields,
  getQuantityToGive,
  getQuantityToGiveFromFields,
} from '@/shared/lib/calculatePrice'

export function useCart() {
  const [items, setItems] = useState<CartItem[]>([])

  // ✅ Ajouter un produit avec une unité de vente spécifique
  const addProductWithUnit = useCallback(
    (product: Product, saleUnit: SaleUnit, quantity: number = 1) => {
      setItems((prev) => {
        const existing = prev.find(
          (i) => i.productId === product.id && i.unitSold === saleUnit.name
        )

        if (existing) {
          const newQuantity = existing.quantity + quantity
          const newQuantityToGive = getQuantityToGive(newQuantity, product)
          const newQuantityInBaseUnit = newQuantityToGive * saleUnit.factor
          if (newQuantityInBaseUnit > product.stockQuantity) return prev

          const newSubtotal = calculatePrice(
            newQuantity,
            saleUnit.price,          // ← prix de l'unité choisie
            product.lotSize,
            product.lotPrice
          )

          return prev.map((i) =>
            i.productId === product.id && i.unitSold === saleUnit.name
              ? {
                  ...i,
                  quantity: newQuantity,
                  quantityToGive: newQuantityToGive,
                  subtotal: newSubtotal,
                  quantityInBaseUnit: newQuantityInBaseUnit,
                }
              : i
          )
        }

        // ✅ Nouvel article
        const quantityToGive = getQuantityToGive(quantity, product)
        const quantityInBaseUnit = quantityToGive * saleUnit.factor
        if (quantityInBaseUnit > product.stockQuantity) return prev

        const subtotal = calculatePrice(
          quantity,
          saleUnit.price,          // ← prix de l'unité choisie
          product.lotSize,
          product.lotPrice
        )

        return [
          ...prev,
          {
            productId: product.id,
            productName: product.name,
            unitPrice: saleUnit.price,
            quantity,
            quantityToGive,                    // ✅ ajouté
            subtotal,                          // ✅ prix dégressif
            imageBase64: product.imageBase64,
            unit: product.unit,
            availableStock: product.stockQuantity,
            unitSold: saleUnit.name,
            unitFactor: saleUnit.factor,
            quantityInBaseUnit,
            lotSize: product.lotSize,          // ✅ ajouté
            lotPrice: product.lotPrice,        // ✅ ajouté
          },
        ]
      })
    },
    []
  )

  const addProduct = useCallback(
    (product: Product) => {
      const baseUnit = product.saleUnits.find((u) => u.factor === 1) ?? product.saleUnits[0]
      if (baseUnit) {
        addProductWithUnit(product, baseUnit, 1)
      }
    },
    [addProductWithUnit]
  )

  const updateQuantity = useCallback(
    (productId: string, unitSold: string, quantity: number) => {
      if (quantity <= 0) {
        setItems((prev) =>
          prev.filter((i) => !(i.productId === productId && i.unitSold === unitSold))
        )
        return
      }
      setItems((prev) =>
        prev.map((i) => {
          if (i.productId !== productId || i.unitSold !== unitSold) return i

          const newQuantityToGive = getQuantityToGiveFromFields(
            quantity,
            i.unitPrice,
            i.lotSize,
            i.lotPrice
          )
          const newQuantityInBaseUnit = newQuantityToGive * i.unitFactor
          if (newQuantityInBaseUnit > i.availableStock) return i

          const newSubtotal = calculatePriceFromFields(
            quantity,
            i.unitPrice,
            i.lotSize,
            i.lotPrice
          )

          return {
            ...i,
            quantity,
            quantityToGive: newQuantityToGive,
            subtotal: newSubtotal,
            quantityInBaseUnit: newQuantityInBaseUnit,
          }
        })
      )
    },
    []
  )

  const removeItem = useCallback((productId: string, unitSold: string) => {
    setItems((prev) =>
      prev.filter((i) => !(i.productId === productId && i.unitSold === unitSold))
    )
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