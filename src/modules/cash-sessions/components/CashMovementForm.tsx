import { useState } from 'react'
import { Button } from '@/shared/components/ui/button'
import { addCashMovement } from '@/core/services/cashMovementService'
import type { CashMovementType } from '@/shared/types'

interface CashMovementFormProps {
  sessionId: string
  onSuccess: () => void
  onCancel: () => void
}

export function CashMovementForm({ sessionId, onSuccess, onCancel }: CashMovementFormProps) {
  const [type, setType] = useState<CashMovementType>('in')
  const [amount, setAmount] = useState(0)
  const [reason, setReason] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    if (amount <= 0) {
      setError('Le montant doit être supérieur à zéro.')
      return
    }
    if (!reason.trim()) {
      setError('La raison est obligatoire.')
      return
    }

    setSaving(true)
    try {
      await addCashMovement(sessionId, type, amount, reason.trim())
      onSuccess()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border border-slate-200 bg-white p-4">
      <h3 className="font-semibold text-slate-900">Mouvement de caisse</h3>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setType('in')}
          className={`rounded-md border-2 p-2 text-sm font-medium ${
            type === 'in'
              ? 'border-green-600 bg-green-50 text-green-700'
              : 'border-slate-300 text-slate-700'
          }`}
        >
          Apport (+)
        </button>
        <button
          type="button"
          onClick={() => setType('out')}
          className={`rounded-md border-2 p-2 text-sm font-medium ${
            type === 'out'
              ? 'border-red-600 bg-red-50 text-red-700'
              : 'border-slate-300 text-slate-700'
          }`}
        >
          Retrait (−)
        </button>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700">Montant (FC) *</label>
        <input
          type="number"
          min="1"
          step="1"
          value={amount}
          onChange={(e) => setAmount(Number(e.target.value))}
          className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          autoFocus
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700">Raison *</label>
        <input
          type="text"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          placeholder={
            type === 'in'
              ? 'Ex: Apport personnel pour payer le loyer'
              : 'Ex: Retrait pour besoins personnels'
          }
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
          {saving ? 'Enregistrement...' : 'Valider'}
        </Button>
      </div>
    </form>
  )
}