import { useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useCategories } from '@/shared/hooks/useCategories'
import { Button } from '@/shared/components/ui/button'
import { Pagination } from '@/shared/components/Pagination'
import { usePagination } from '@/shared/hooks/usePagination'
import { CategoryForm } from '../components/CategoryForm'
import type { Category } from '@/shared/types'

export function CategoriesPage() {
  const { categories, isLoading, create, update, remove } = useCategories()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Category | undefined>(undefined)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const {
    currentPage,
    setPage,
    pageSize,
    totalPages,
    totalItems,
    paginatedItems: paginatedCategories,
  } = usePagination(categories, 20)

  function handleEdit(category: Category) {
    setEditing(category)
    setShowForm(true)
  }

  function handleCancel() {
    setEditing(undefined)
    setShowForm(false)
  }

  async function handleSubmit(data: { name: string; description?: string; color?: string }) {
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
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Catégories</h1>
          <p className="mt-2 text-slate-600">
            Organisez vos produits par catégories.
          </p>
        </div>
        {!showForm && (
          <Button onClick={() => setShowForm(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Nouvelle catégorie
          </Button>
        )}
      </div>

      {showForm && (
        <CategoryForm
          initialData={editing}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
        />
      )}

      {categories.length === 0 && !showForm && (
        <div className="rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 p-12 text-center">
          <p className="text-slate-500">
            Aucune catégorie pour l'instant. Cliquez sur "Nouvelle catégorie" pour commencer.
          </p>
        </div>
      )}

      {categories.length > 0 && (
        <>
          {/* Vue mobile : cartes */}
          <div className="space-y-2 lg:hidden">
            {paginatedCategories.map((cat) => (
              <div
                key={cat.id}
                className="rounded-lg border border-slate-200 bg-white p-3"
              >
                <div className="flex items-start gap-3">
                  <div
                    className="h-10 w-10 shrink-0 rounded"
                    style={{ backgroundColor: cat.color ?? '#cbd5e1' }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-slate-900">{cat.name}</p>
                    {cat.description && (
                      <p className="mt-1 text-xs text-slate-500">{cat.description}</p>
                    )}
                  </div>
                  <div className="flex flex-col gap-1">
                    <Button variant="outline" size="sm" onClick={() => handleEdit(cat)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setDeletingId(cat.id)}
                    >
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Vue desktop : tableau */}
          <div className="hidden overflow-hidden rounded-lg border border-slate-200 bg-white lg:block">
            <table className="w-full">
              <thead className="bg-slate-50 text-left text-sm font-medium text-slate-600">
                <tr>
                  <th className="px-4 py-3">Couleur</th>
                  <th className="px-4 py-3">Nom</th>
                  <th className="px-4 py-3">Description</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {paginatedCategories.map((cat) => (
                  <tr key={cat.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div
                        className="h-6 w-6 rounded"
                        style={{ backgroundColor: cat.color ?? '#cbd5e1' }}
                      />
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">{cat.name}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {cat.description ?? '—'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => handleEdit(cat)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => setDeletingId(cat.id)}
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

          {/* Pagination commune */}
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            pageSize={pageSize}
            onPageChange={setPage}
          />
        </>
      )}

      {deletingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-lg bg-white p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-slate-900">Confirmer la suppression</h3>
            <p className="mt-2 text-slate-600">
              Êtes-vous sûr de vouloir supprimer cette catégorie ? Cette action est irréversible.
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