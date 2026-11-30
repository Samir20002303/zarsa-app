import { useState, useMemo, useEffect } from 'react'
import { Plus, Pencil, Trash2, Users, Phone } from 'lucide-react'
import { useCustomers } from '@/shared/hooks/useCustomers'
import { Button } from '@/shared/components/ui/button'
import { Pagination } from '@/shared/components/Pagination'
import { usePagination } from '@/shared/hooks/usePagination'
import { CustomerForm } from '../components/CustomerForm'
import { CustomerDetail } from '../components/CustomerDetail'
import type { Customer } from '@/shared/types'

export function CustomersPage() {
  const { customers, isLoading, create, update, remove } = useCustomers()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Customer | undefined>(undefined)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [detailId, setDetailId] = useState<string | null>(null)
  const [search, setSearch] = useState('')

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim()
    return customers.filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        (c.phone ?? '').toLowerCase().includes(q),
    )
  }, [customers, search])

  const totalDebt = useMemo(
    () => customers.reduce((sum, c) => sum + c.balance, 0),
    [customers],
  )

  const {
    currentPage,
    setPage,
    resetPage,
    pageSize,
    totalPages,
    totalItems,
    paginatedItems: paginatedCustomers,
  } = usePagination(filtered, 15)

  useEffect(() => {
    resetPage()
  }, [search, resetPage])

  function handleEdit(customer: Customer) {
    setEditing(customer)
    setShowForm(true)
  }

  function handleCancel() {
    setEditing(undefined)
    setShowForm(false)
  }

  async function handleSubmit(
    data: Omit<Customer, 'id' | 'createdAt' | 'updatedAt' | 'balance'>,
  ) {
    if (editing) {
      await update(editing.id, data)
    } else {
      await create({ ...data, balance: 0 })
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

  if (detailId) {
    const customer = customers.find((c) => c.id === detailId)
    if (customer) {
      return <CustomerDetail customer={customer} onBack={() => setDetailId(null)} />
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Clients</h1>
          <p className="mt-2 text-slate-600">
            Gérez vos clients et suivez leurs crédits.
          </p>
        </div>
        {!showForm && (
          <Button onClick={() => setShowForm(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Nouveau client
          </Button>
        )}
      </div>

      {customers.length > 0 && (
        <div className="rounded-lg border border-orange-200 bg-orange-50 p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-orange-700">
              Crédits clients en cours
            </span>
            <span className="text-2xl font-bold text-orange-700">
              {totalDebt.toLocaleString('fr-FR')} FC
            </span>
          </div>
        </div>
      )}

      {showForm && (
        <CustomerForm
          initialData={editing}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
        />
      )}

      {customers.length > 0 && (
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher par nom ou téléphone..."
          className="w-full rounded-md border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      )}

      {filtered.length === 0 && !showForm && (
        <div className="rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 p-12 text-center">
          <Users className="mx-auto h-12 w-12 text-slate-400" />
          <p className="mt-4 text-slate-500">
            {customers.length === 0
              ? "Aucun client pour l'instant. Cliquez sur \"Nouveau client\" pour commencer."
              : 'Aucun client ne correspond à votre recherche.'}
          </p>
        </div>
      )}

      {filtered.length > 0 && (
        <>
          {/* Vue mobile : cartes */}
          <div className="space-y-2 lg:hidden">
            {paginatedCustomers.map((c) => (
              <div
                key={c.id}
                className="rounded-lg border border-slate-200 bg-white p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <button
                      onClick={() => setDetailId(c.id)}
                      className="truncate text-left font-medium text-blue-600 hover:underline"
                    >
                      {c.name}
                    </button>
                    <p className="mt-1 text-xs text-slate-500">
                      {c.phone ? (
                        <span className="inline-flex items-center gap-1">
                          <Phone className="h-3 w-3" />
                          {c.phone}
                        </span>
                      ) : (
                        'Sans téléphone'
                      )}
                    </p>
                    <p className="mt-1 text-sm">
                      <span
                        className={
                          c.balance > 0
                            ? 'font-bold text-orange-600'
                            : 'text-slate-500'
                        }
                      >
                        Crédit : {c.balance.toLocaleString('fr-FR')} FC
                      </span>
                    </p>
                  </div>
                  <div className="flex flex-col gap-1">
                    <Button variant="outline" size="sm" onClick={() => handleEdit(c)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setDeletingId(c.id)}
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
                  <th className="px-4 py-3">Nom</th>
                  <th className="px-4 py-3">Téléphone</th>
                  <th className="px-4 py-3 text-right">Crédit restant</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {paginatedCustomers.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <button
                        onClick={() => setDetailId(c.id)}
                        className="font-medium text-blue-600 hover:underline"
                      >
                        {c.name}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {c.phone ? (
                        <span className="inline-flex items-center gap-1">
                          <Phone className="h-3 w-3" />
                          {c.phone}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span
                        className={
                          c.balance > 0
                            ? 'font-bold text-orange-600'
                            : 'text-slate-500'
                        }
                      >
                        {c.balance.toLocaleString('fr-FR')} FC
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1">
                        <Button variant="outline" size="icon" onClick={() => handleEdit(c)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => setDeletingId(c.id)}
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
              Êtes-vous sûr de vouloir supprimer ce client ? Cette action est irréversible.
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