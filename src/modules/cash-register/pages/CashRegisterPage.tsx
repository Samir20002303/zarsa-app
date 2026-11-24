import { useProducts } from '@/shared/hooks/useProducts'
import { useCategories } from '@/shared/hooks/useCategories'
import { useCart } from '@/shared/hooks/useCart'
import { ProductGrid } from '../components/ProductGrid'
import { Cart } from '../components/Cart'

export function CashRegisterPage() {
  const { products, isLoading: loadingProducts } = useProducts()
  const { categories } = useCategories()
  const cart = useCart()

  if (loadingProducts) {
    return <div className="p-6 text-slate-500">Chargement...</div>
  }

  return (
    <div className="grid h-[calc(100vh-8rem)] grid-cols-1 gap-4 lg:grid-cols-3">
      {/* Grille produits (2/3) */}
      <div className="lg:col-span-2">
        <ProductGrid
          products={products}
          categories={categories}
          onAddProduct={cart.addProduct}
        />
      </div>

      {/* Panier (1/3) */}
      <div>
        <Cart
          items={cart.items}
          subtotal={cart.subtotal}
          total={cart.total}
          itemCount={cart.itemCount}
          onUpdateQuantity={cart.updateQuantity}
          onRemove={cart.removeItem}
          onClear={cart.clearCart}
        />
      </div>
    </div>
  )
}