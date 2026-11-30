import { useState, useMemo, useEffect } from 'react'
import { Plus, Pencil, Trash2, Wallet } from 'lucide-react'
import { useExpenses } from '@/shared/hooks/useExpenses'
import { useExpenseCategories } from '@/shared/hooks/useExpenseCategories'
import { Button } from '@/shared/components/ui/button'
import { Pagination } from '@/shared/components/Pagination'
import { usePagination } from '@/shared/hooks/usePagination'
import { ExpenseForm } from '../components/ExpenseForm'
import type { Expense } from '@/shared/types'
import { CashFlowSummary } from '../components/CashFlowSummary'

export function ExpensesPage() {
  const { expenses, isLoading, create, update, remove } = useExpenses()
  const { categories } = useExpenseCategories()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Expense | undefined>(undefined)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [filterMonth, setFilterMonth] = useState('')
  const [filterCategory, setFilterCategory] = useState('')

  const filtered = useMemo(() => {
    return expenses.filter((e) => {
      const matchMonth = !filterMonth || e.date.slice(0, 7) === filterMonth
      const matchCat = !filterCategory || e.categoryId === filterCategory
      return matchMonth && matchCat
    })
  }, [expenses, filterMonth, filterCategory])

  const total = useMemo(() => filtered.reduce((s, e) => s + e.amount, 0), [filtered])

  const {
    currentPage,
    setPage,
    resetPage,
    pageSize,
    totalPages,
    totalItems,
    paginatedItems: paginatedExpenses,
  } = usePagination(filtered, 15)   // ✅ 15 par page

  useEffect(() => {
    resetPage()
  }, [filterMonth, filterCategory, resetPage])

  function categoryName(id: string) {
    return categories.find((c) => c.id === id)?.name ?? '—'
  }

  function categoryColor(id: string) {
    return categories.find((c) => c.id === id)?.color ?? '#6b7280'
  }

  function handleEdit(expense: Expense) {
    setEditing(expense)
    setShowForm(true)
  }

  function handleCancel() {
    setEditing(undefined)
    setShowForm(false)
  }

  async function handleSubmit(data: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>) {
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
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Dépenses</h1>
          <p className="mt-2 text-slate-600">
            Suivez les sorties d'argent de votre commerce.
          </p>
        </div>
        {!showForm && (
          <Button onClick={() => setShowForm(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Nouvelle dépense
          </Button>
        )}
      </div>
      <CashFlowSummary />

      {showForm && (
        <ExpenseForm
          initialData={editing}
          categories={categories}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
        />
      )}

      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="month"
          value={filterMonth}
          onChange={(e) => setFilterMonth(e.target.value)}
          className="rounded-md border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="rounded-md border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
          <option value="">Toutes les catégories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        {(filterMonth || filterCategory) && (
          <Button variant="outline" onClick={() => { setFilterMonth(''); setFilterCategory('') }}>
            Réinitialiser
          </Button>
        )}
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-600">
            Total {filterMonth || filterCategory ? 'filtré' : ''} : {filtered.length} dépense{filtered.length > 1 ? 's' : ''}
          </span>
          <span className="text-2xl font-bold text-red-600">
            {total.toLocaleString('fr-FR')} FC
          </span>
        </div>
      </div>

      {filtered.length === 0 && !showForm && (
        <div className="rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 p-12 text-center">
          <Wallet className="mx-auto h-12 w-12 text-slate-400" />
          <p className="mt-4 text-slate-500">
            {expenses.length === 0
              ? "Aucune dépense pour l'instant. Cliquez sur \"Nouvelle dépense\" pour commencer."
              : 'Aucune dépense ne correspond aux filtres.'}
          </p>
        </div>
      )}

      {filtered.length > 0 && (
        <>
          {/* Vue mobile : cartes */}
          <div className="space-y-2 lg:hidden">
            {paginatedExpenses.map((e) => (
              <div
                key={e.id}
                className="rounded-lg border border-slate-200 bg-white p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-slate-900">{e.label}</p>
                    <p className="text-xs text-slate-500">
                      {new Date(e.date).toLocaleDateString('fr-FR')} ·{' '}
                      {e.paymentMethod === 'cash' ? 'Espèces' : 'Crédit'}
                    </p>
                    <div className="mt-1">
                      <span
                        className="inline-block rounded-full px-2 py-1 text-xs font-medium text-white"
                        style={{ backgroundColor: categoryColor(e.categoryId) }}
                      >
                        {categoryName(e.categoryId)}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-bold text-red-600">
                      -{e.amount.toLocaleString('fr-FR')} FC
                    </p>
                  </div>
                  <div className="flex flex-col gap-1">
                    <Button variant="outline" size="sm" onClick={() => handleEdit(e)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setDeletingId(e.id)}
                    >
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Vue desktop : tableau */}
          <div className="hidden overflow-x-auto rounded-lg border border-slate-200 bg-white lg:block">
            <table className="w-full">
              <thead className="bg-slate-50 text-left text-sm font-medium text-slate-600">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Libellé</th>
                  <th className="px-4 py-3">Catégorie</th>
                  <th className="px-4 py-3">Paiement</th>
                  <th className="px-4 py-3 text-right">Montant</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {paginatedExpenses.map((e) => (
                  <tr key={e.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {new Date(e.date).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">{e.label}</td>
                    <td className="px-4 py-3">
                      <span
                        className="inline-block rounded-full px-2 py-1 text-xs font-medium text-white"
                        style={{ backgroundColor: categoryColor(e.categoryId) }}
                      >
                        {categoryName(e.categoryId)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {e.paymentMethod === 'cash' ? 'Espèces' : 'Crédit'}
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-red-600">
                      -{e.amount.toLocaleString('fr-FR')} FC
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1">
                        <Button variant="outline" size="icon" onClick={() => handleEdit(e)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="icon" onClick={() => setDeletingId(e.id)}>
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
              Êtes-vous sûr de vouloir supprimer cette dépense ? Cette action est irréversible.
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