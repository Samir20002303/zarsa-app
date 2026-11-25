import { useState } from 'react'
import { Button } from '@/shared/components/ui/button'
import { useCustomers } from '@/shared/hooks/useCustomers'
import type { PaymentMethod } from '@/shared/types'

interface PaymentDialogProps {
  total: number
  onConfirm: (
    method: PaymentMethod,
    amountReceived: number,
    isCredit: boolean,
    customerId?: string
  ) => Promise<void>
  onClose: () => void
}

export function PaymentDialog({ total, onConfirm, onClose }: PaymentDialogProps) {
  const { customers } = useCustomers()
  const [method, setMethod] = useState<PaymentMethod>('cash')
  const [amountReceived, setAmountReceived] = useState(total)
  const [customerId, setCustomerId] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const isCredit = method === 'credit'
  const change = Math.max(0, amountReceived - total)
  const insufficient = !isCredit && amountReceived < total

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    if (!isCredit && amountReceived < total) {
      setError('Le montant reçu est insuffisant.')
      return
    }

    if (isCredit && !customerId) {
      setError('Sélectionnez un client pour la vente à crédit.')
      return
    }

    setSaving(true)
    try {
      await onConfirm(method, isCredit ? 0 : amountReceived, isCredit, customerId || undefined)
    } catch (err) {
      setError((err as Error).message)
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
        <h3 className="text-lg font-semibold text-slate-900">Encaissement</h3>
        <p className="mt-1 text-3xl font-bold text-blue-600">
          {total.toLocaleString('fr-FR')} FC
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700">Mode de paiement</label>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMethod('cash')}
                className={`rounded-md border-2 p-3 text-sm font-medium transition-colors ${
                  method === 'cash'
                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                    : 'border-slate-300 text-slate-700 hover:border-slate-400'
                }`}
              >
                Espèces
              </button>
              <button
                type="button"
                onClick={() => setMethod('credit')}
                className={`rounded-md border-2 p-3 text-sm font-medium transition-colors ${
                  method === 'credit'
                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                    : 'border-slate-300 text-slate-700 hover:border-slate-400'
                }`}
              >
                Crédit
              </button>
            </div>
          </div>

          {isCredit && (
            <div>
              <label className="block text-sm font-medium text-slate-700">Client *</label>
              <select
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="">Sélectionner un client</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}{c.phone ? ' — ' + c.phone : ''}
                  </option>
                ))}
              </select>
              {customers.length === 0 && (
                <p className="mt-1 text-xs text-orange-600">
                  Aucun client enregistré. Créez-en un dans la page Clients.
                </p>
              )}
            </div>
          )}

          {!isCredit && (
            <div>
              <label className="block text-sm font-medium text-slate-700">
                Montant reçu (FC)
              </label>
              <input
                type="number"
                min={total}
                step="1"
                value={amountReceived}
                onChange={(e) => setAmountReceived(Number(e.target.value))}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-lg focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                autoFocus
              />
            </div>
          )}

          {!isCredit && (
            <div className="rounded-md bg-slate-50 p-3">
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Monnaie à rendre</span>
                <span className={`font-bold ${insufficient ? 'text-red-600' : 'text-green-600'}`}>
                  {insufficient ? '—' : change.toLocaleString('fr-FR') + ' FC'}
                </span>
              </div>
            </div>
          )}

          {isCredit && (
            <div className="rounded-md bg-orange-50 p-3 text-sm text-orange-700">
              La vente sera enregistrée comme crédit. Le solde du client sera mis à jour.
            </div>
          )}

          {error && (
            <div className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={saving}>
              Annuler
            </Button>
            <Button type="submit" disabled={saving || insufficient}>
              {saving ? 'Enregistrement...' : 'Valider la vente'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}