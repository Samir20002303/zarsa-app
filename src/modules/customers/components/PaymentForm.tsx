import { useState } from 'react'
import { db } from '@/core/database'
import { generateId, now } from '@/core/database/helpers'
import { Button } from '@/shared/components/ui/button'
import type { Customer, PaymentType, PaymentMethod } from '@/shared/types'

interface PaymentFormProps {
  customer: Customer
  onClose: () => void
}

export function PaymentForm({ customer, onClose }: PaymentFormProps) {
  const [type, setType] = useState<PaymentType>('payment')
  const [amount, setAmount] = useState(0)
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    if (amount <= 0) {
      setError('Le montant doit être supérieur à zéro.')
      return
    }

    if (type === 'payment' && amount > customer.balance) {
      setError('Le montant dépasse le crédit restant.')
      return
    }

    setSaving(true)
    try {
      await db.transaction('rw', db.customers, db.payments, async () => {
        const delta = type === 'payment' ? -amount : amount
        const newBalance = customer.balance + delta

        await db.customers.put({
          ...customer,
          balance: Math.max(0, newBalance),
          updatedAt: now(),
        })

        await db.payments.add({
          id: generateId(),
          customerId: customer.id,
          type,
          amount,
          paymentMethod,
          notes: notes.trim() || undefined,
          createdAt: now(),
        })
      })
      onClose()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
        <h3 className="text-lg font-semibold text-slate-900">Enregistrer un paiement</h3>
        <p className="mt-1 text-sm text-slate-600">
          {customer.name} — Crédit restant : {customer.balance.toLocaleString('fr-FR')} FC
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700">Type</label>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setType('payment')}
                className={`rounded-md border-2 p-2 text-sm font-medium ${
                  type === 'payment'
                    ? 'border-green-600 bg-green-50 text-green-700'
                    : 'border-slate-300 text-slate-700'
                }`}
              >
                Paiement
              </button>
              <button
                type="button"
                onClick={() => setType('refund')}
                className={`rounded-md border-2 p-2 text-sm font-medium ${
                  type === 'refund'
                    ? 'border-red-600 bg-red-50 text-red-700'
                    : 'border-slate-300 text-slate-700'
                }`}
              >
                Remboursement
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Montant (FC) *</label>
            <input
              type="number"
              min="1"
              step="1"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-lg focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Mode de paiement</label>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPaymentMethod('cash')}
                className={`rounded-md border-2 p-2 text-sm font-medium ${
                  paymentMethod === 'cash'
                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                    : 'border-slate-300 text-slate-700'
                }`}
              >
                Espèces
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod('credit')}
                className={`rounded-md border-2 p-2 text-sm font-medium ${
                  paymentMethod === 'credit'
                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                    : 'border-slate-300 text-slate-700'
                }`}
              >
                Autre
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Notes</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              placeholder="Optionnel"
            />
          </div>

          {error && (
            <div className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</div>
          )}

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={saving}>
              Annuler
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Enregistrement...' : 'Valider'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}