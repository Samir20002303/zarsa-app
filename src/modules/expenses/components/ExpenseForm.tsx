import { useState } from 'react'
import { Button } from '@/shared/components/ui/button'
import type { Expense, ExpenseCategory, PaymentMethod } from '@/shared/types'

interface ExpenseFormProps {
  initialData?: Expense
  categories: ExpenseCategory[]
  onSubmit: (data: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>
  onCancel: () => void
}

function toDateInput(iso: string): string {
  return iso.slice(0, 10)
}

export function ExpenseForm({ initialData, categories, onSubmit, onCancel }: ExpenseFormProps) {
  const [label, setLabel] = useState(initialData?.label ?? '')
  const [amount, setAmount] = useState(initialData?.amount ?? 0)
  const [categoryId, setCategoryId] = useState(initialData?.categoryId ?? categories[0]?.id ?? '')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    initialData?.paymentMethod ?? 'cash'
  )
  const [date, setDate] = useState(
    initialData ? toDateInput(initialData.date) : toDateInput(new Date().toISOString())
  )
  const [notes, setNotes] = useState(initialData?.notes ?? '')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    if (!label.trim()) {
      setError('Le libellé est obligatoire.')
      return
    }
    if (amount <= 0) {
      setError('Le montant doit être supérieur à zéro.')
      return
    }
    if (!categoryId) {
      setError('La catégorie est obligatoire.')
      return
    }

    setSaving(true)
    try {
      await onSubmit({
        label: label.trim(),
        amount: Math.round(amount),
        categoryId,
        paymentMethod,
        date: new Date(date).toISOString(),
        notes: notes.trim() || undefined,
      })
    } catch (err) {
      setError('Erreur : ' + (err as Error).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border border-slate-200 bg-white p-6">
      <h2 className="text-lg font-semibold text-slate-900">
        {initialData ? 'Modifier la dépense' : 'Nouvelle dépense'}
      </h2>

      <div>
        <label className="block text-sm font-medium text-slate-700">Libellé *</label>
        <input
          type="text"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          placeholder="Ex: Loyer novembre"
          autoFocus
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-slate-700">Montant (FC) *</label>
          <input
            type="number"
            min="1"
            step="1"
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700">Date *</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700">Catégorie *</label>
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
          <option value="">Sélectionner une catégorie</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700">Mode de paiement *</label>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setPaymentMethod('cash')}
            className={`rounded-md border-2 p-3 text-sm font-medium transition-colors ${
              paymentMethod === 'cash'
                ? 'border-blue-600 bg-blue-50 text-blue-700'
                : 'border-slate-300 text-slate-700 hover:border-slate-400'
            }`}
          >
            Espèces
          </button>
          <button
            type="button"
            onClick={() => setPaymentMethod('credit')}
            className={`rounded-md border-2 p-3 text-sm font-medium transition-colors ${
              paymentMethod === 'credit'
                ? 'border-blue-600 bg-blue-50 text-blue-700'
                : 'border-slate-300 text-slate-700 hover:border-slate-400'
            }`}
          >
            Crédit
          </button>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700">Notes</label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={2}
          className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          placeholder="Optionnel"
        />
      </div>

      {error && (
        <div className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</div>
      )}

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>
          Annuler
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? 'Enregistrement...' : initialData ? 'Mettre à jour' : 'Enregistrer'}
        </Button>
      </div>
    </form>
  )
}