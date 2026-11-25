import { useState } from 'react'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { FormField } from '@/shared/components/FormField'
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

      <FormField label="Type" required>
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
      </FormField>

      <FormField label="Montant (FC)" required error={error}>
        <Input
          type="number"
          min="1"
          step="1"
          value={amount}
          onChange={(e) => setAmount(Number(e.target.value))}
          autoFocus
        />
      </FormField>

      <FormField label="Raison" required>
        <Input
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder={
            type === 'in'
              ? 'Ex: Apport personnel pour payer le loyer'
              : 'Ex: Retrait pour besoins personnels'
          }
        />
      </FormField>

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