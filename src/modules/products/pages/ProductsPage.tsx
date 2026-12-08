import { useState, useMemo } from 'react'
import { Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { useProducts } from '@/shared/hooks/useProducts'
import { useCategories } from '@/shared/hooks/useCategories'
import { Button } from '@/shared/components/ui/button'
import { ProductForm } from '../components/ProductForm'
import type { Product } from '@/shared/types'

import { useEffect } from 'react'
import { Pagination } from '@/shared/components/Pagination'
import { usePagination } from '@/shared/hooks/usePagination'

import { formatStock } from '@/shared/lib/formatStock'

export function ProductsPage() {
  const { products, isLoading, create, update, remove } = useProducts()
  const { categories } = useCategories()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Product | undefined>(undefined)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [filterCategory, setFilterCategory] = useState('')

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim()
    return products.filter((p) => {
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.sku ?? '').toLowerCase().includes(q) ||
        (p.barcode ?? '').toLowerCase().includes(q)
      const matchCat = !filterCategory || p.categoryId === filterCategory
      return matchSearch && matchCat
    })
  }, [products, search, filterCategory])

  const {
    currentPage,
    setPage,
    resetPage,
    pageSize,
    totalPages,
    totalItems,
    paginatedItems: paginatedProducts,
  } = usePagination(filtered, 15)


  useEffect(() => {
    resetPage()
  }, [search, filterCategory, resetPage])


  function categoryName(id?: string) {
    if (!id) return '—'
    return categories.find((c) => c.id === id)?.name ?? '—'
  }

  function handleEdit(product: Product) {
    setEditing(product)
    setShowForm(true)
  }

  function handleCancel() {
    setEditing(undefined)
    setShowForm(false)
  }

  async function handleSubmit(data: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) {
    if (editing) {
      await update(editing.id, data)
    } else {
      await create(data)
    }
    handleCancel()
  }

  async function handleDelete(id: string) {
    await remove(id)
    setDeletingId(null)
  }

  if (isLoading) {
    return <div className="p-6 text-slate-500">Chargement...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Produits</h1>
          <p className="mt-2 text-slate-600">
            Gérez votre catalogue : {products.length} produit{products.length > 1 ? 's' : ''}.
          </p>
        </div>
        {!showForm && (
          <Button onClick={() => setShowForm(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Nouveau produit
          </Button>
        )}
      </div>

      {showForm && (
        <ProductForm
          initialData={editing}
          categories={categories}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
        />
      )}

      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par nom, SKU ou code-barres..."
            className="w-full rounded-md border border-slate-300 py-2 pl-10 pr-3 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="rounded-md border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
          <option value="">Toutes les catégories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 && !showForm && (
        <div className="rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 p-12 text-center">
          <p className="text-slate-500">
            {products.length === 0
              ? "Aucun produit pour l'instant. Cliquez sur \"Nouveau produit\" pour commencer."
              : 'Aucun produit ne correspond à votre recherche.'}
          </p>
        </div>
      )}

      {filtered.length > 0 && (
        <>
          {/* Vue mobile : cartes */}
          <div className="space-y-2 lg:hidden">
            {paginatedProducts.map((p) => (
              <div
                key={p.id}
                className="rounded-lg border border-slate-200 bg-white p-3"
              >
                <div className="flex items-start gap-3">
                  {p.imageBase64 ? (
                    <img
                      src={p.imageBase64}
                      alt={p.name}
                      className="h-14 w-14 shrink-0 rounded object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded bg-slate-100 text-xs text-slate-400">
                      —
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-slate-900">{p.name}</p>
                    <p className="text-xs text-slate-500">
                      {p.sku ?? 'Sans SKU'} · {categoryName(p.categoryId)}
                    </p>
                    <div className="mt-1 flex items-center justify-between">
                      <span className="text-sm font-bold text-blue-600">
                        {p.sellingPrice.toLocaleString('fr-FR')} FC
                      </span>
                      <span
                        className={
                          p.stockQuantity <= p.alertThreshold
                            ? 'text-xs font-medium text-red-600'
                            : 'text-xs text-slate-600'
                        }
                      >
                        Stock: {formatStock(p.stockQuantity, p.unit)}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="mt-2 flex justify-end gap-1">
                  <Button variant="outline" size="sm" onClick={() => handleEdit(p)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setDeletingId(p.id)}>
                    <Trash2 className="h-4 w-4 text-red-600" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination mobile */}
          <div className="lg:hidden">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={totalItems}
              pageSize={pageSize}
              onPageChange={setPage}
            />
          </div>

          {/* Vue desktop : tableau */}
          <div className="hidden rounded-lg border border-slate-200 bg-white lg:block">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 text-left text-sm font-medium text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Image</th>
                    <th className="px-4 py-3">Nom</th>
                    <th className="px-4 py-3">SKU</th>
                    <th className="px-4 py-3">Catégorie</th>
                    <th className="px-4 py-3 text-right">Prix vente</th>
                    <th className="px-4 py-3 text-right">Stock</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {paginatedProducts.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        {p.imageBase64 ? (
                          <img
                            src={p.imageBase64}
                            alt={p.name}
                            className="h-10 w-10 rounded object-cover"
                          />
                        ) : (
                          <div className="flex h-10 w-10 items-center justify-center rounded bg-slate-100 text-xs text-slate-400">
                            —
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-900">{p.name}</td>
                      <td className="px-4 py-3 text-sm text-slate-500">{p.sku ?? '—'}</td>
                      <td className="px-4 py-3 text-sm text-slate-600">{categoryName(p.categoryId)}</td>
                      <td className="px-4 py-3 text-right font-medium text-slate-900">
                        {p.sellingPrice.toLocaleString('fr-FR')} FC
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span
                          className={
                            p.stockQuantity <= p.alertThreshold
                              ? 'font-medium text-red-600'
                              : 'text-slate-700'
                          }
                        >
                          {formatStock(p.stockQuantity, p.unit)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-1">
                          <Button variant="outline" size="icon" onClick={() => handleEdit(p)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => setDeletingId(p.id)}
                          >
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination desktop */}
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={totalItems}
              pageSize={pageSize}
              onPageChange={setPage}
            />
          </div>
        </>
      )}

      {deletingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-lg bg-white p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-slate-900">Confirmer la suppression</h3>
            <p className="mt-2 text-slate-600">
              Êtes-vous sûr de vouloir supprimer ce produit ? Cette action est irréversible.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <Button variant="outline" onClick={() => setDeletingId(null)}>
                Annuler
              </Button>
              <Button variant="destructive" onClick={() => handleDelete(deletingId)}>
                Supprimer
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}