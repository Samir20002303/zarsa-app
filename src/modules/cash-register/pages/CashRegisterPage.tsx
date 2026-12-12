import { useState } from 'react'
import { useProducts } from '@/shared/hooks/useProducts'
import { useCategories } from '@/shared/hooks/useCategories'
import { useCart } from '@/shared/hooks/useCart'
import { useSales } from '@/shared/hooks/useSales'
import { useSettings } from '@/shared/hooks/useSettings'
import { ProductGrid } from '../components/ProductGrid'
import { Cart } from '../components/Cart'
import { PaymentDialog } from '../components/PaymentDialog'
import { Receipt } from '../components/Receipt'
import type { Sale, PaymentMethod } from '@/shared/types'
import { AlertTriangle } from 'lucide-react'

export function CashRegisterPage() {
  const { products, isLoading: loadingProducts } = useProducts()
  const { categories } = useCategories()
  const { settings } = useSettings()
  const { createSale } = useSales()
  const cart = useCart()

  const [showPayment, setShowPayment] = useState(false)
  const [completedSale, setCompletedSale] = useState<Sale | null>(null)
  const [error, setError] = useState<string | null>(null)

  const bonusCount = cart.items.filter(
    (item) => (item.quantityToGive ?? item.quantity) > item.quantity
  ).length

  const lowStockCount = products.filter(
    (p) => p.isActive && p.stockQuantity > 0 && p.stockQuantity <= p.alertThreshold
  ).length

  const outOfStockCount = products.filter(
    (p) => p.isActive && p.stockQuantity === 0
  ).length

  if (loadingProducts) {
    return <div className="p-6 text-slate-500">Chargement...</div>
  }

  async function handlePaymentConfirm(
    method: PaymentMethod,
    amountReceived: number,
    isCredit: boolean,
    customerId?: string
  ) {
    setError(null)
    try {
      const sale = await createSale({
        items: cart.items,
        paymentMethod: method,
        amountReceived,
        isCredit,
        customerId,
      })
      cart.clearCart()
      setShowPayment(false)
      setCompletedSale(sale)
    } catch (err) {
      setError((err as Error).message)
    }
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</div>
      )}

      {/* ✅ Bandeau alertes stock */}
      {(lowStockCount > 0 || outOfStockCount > 0) && (
        <div className="flex flex-wrap gap-2 text-sm">
          {lowStockCount > 0 && (
            <div className="flex items-center gap-1.5 rounded-md bg-orange-50 px-3 py-1.5 text-orange-700">
              <AlertTriangle className="h-4 w-4" />
              <span>
                {lowStockCount} produit{lowStockCount > 1 ? 's' : ''} en stock bas
              </span>
            </div>
          )}
          {outOfStockCount > 0 && (
            <div className="flex items-center gap-1.5 rounded-md bg-red-50 px-3 py-1.5 text-red-700">
              <AlertTriangle className="h-4 w-4" />
              <span>
                {outOfStockCount} produit{outOfStockCount > 1 ? 's' : ''} en rupture
              </span>
            </div>
          )}
        </div>
      )}

      {/*
        Mobile : produits (55dvh) en haut + panier (40dvh) en bas, tous deux scrollables
        Desktop : produits (2/3) à gauche + panier (1/3) à droite, hauteur totale fixe
      */}
      <div className="grid gap-4 lg:h-[calc(100vh-10rem)] lg:grid-cols-3">
        {/* Produits */}
        <div className="h-[55dvh] min-h-0 lg:col-span-2 lg:h-full">
          <ProductGrid
            products={products}
            categories={categories}
            onAddProductWithUnit={cart.addProductWithUnit}
          />
        </div>

        {/* Panier : collé en bas sur mobile, à droite sur desktop */}
        <div className="h-[40dvh] min-h-0 lg:h-full">
          <Cart
            items={cart.items}
            subtotal={cart.subtotal}
            total={cart.total}
            itemCount={cart.itemCount}
            bonusCount={bonusCount}
            onUpdateQuantity={cart.updateQuantity}
            onRemove={cart.removeItem}
            onClear={cart.clearCart}
            onCheckout={() => setShowPayment(true)}
          />
        </div>
      </div>

      {showPayment && (
        <PaymentDialog
          total={cart.total}
          items={cart.items}
          onConfirm={handlePaymentConfirm}
          onClose={() => setShowPayment(false)}
        />
      )}

      {completedSale && (
        <Receipt
          sale={completedSale}
          settings={settings}
          onClose={() => setCompletedSale(null)}
        />
      )}
    </div>
  )
}