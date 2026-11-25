import { useState } from 'react'
import { Button } from '@/shared/components/ui/button'

interface OpenSessionFormProps {
  onOpen: (openingAmount: number, notes?: string) => Promise<void>
}

export function OpenSessionForm({ onOpen }: OpenSessionFormProps) {
  const [openingAmount, setOpeningAmount] = useState(0)
  const [notes, setNotes] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    if (openingAmount < 0) {
      setError("Le montant d'ouverture ne peut pas être négatif.")
      return
    }

    setSaving(true)
    try {
      await onOpen(openingAmount, notes.trim() || undefined)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-lg border border-slate-200 bg-white p-6">
      <h2 className="text-lg font-semibold text-slate-900">Ouvrir la caisse</h2>
      <p className="mt-1 text-sm text-slate-600">
        Saisissez le montant présent dans la caisse au début de la journée.
      </p>

      <div className="mt-4 space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700">
            Montant d'ouverture (FC) *
          </label>
          <input
            type="number"
            min="0"
            step="1"
            value={openingAmount}
            onChange={(e) => setOpeningAmount(Number(e.target.value))}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-lg focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            autoFocus
          />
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

        <div className="flex justify-end">
          <Button type="submit" disabled={saving}>
            {saving ? 'Ouverture...' : 'Ouvrir la caisse'}
          </Button>
        </div>
      </div>
    </form>
  )
}