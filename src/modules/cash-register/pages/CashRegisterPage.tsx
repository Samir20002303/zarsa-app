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

export function CashRegisterPage() {
  const { products, isLoading: loadingProducts } = useProducts()
  const { categories } = useCategories()
  const { settings } = useSettings()
  const { createSale } = useSales()
  const cart = useCart()

  const [showPayment, setShowPayment] = useState(false)
  const [completedSale, setCompletedSale] = useState<Sale | null>(null)
  const [error, setError] = useState<string | null>(null)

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

      <div className="grid h-[calc(100vh-10rem)] grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ProductGrid
            products={products}
            categories={categories}
            onAddProductWithUnit={cart.addProductWithUnit}
          />
        </div>

        <div>
          <Cart
            items={cart.items}
            subtotal={cart.subtotal}
            total={cart.total}
            itemCount={cart.itemCount}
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