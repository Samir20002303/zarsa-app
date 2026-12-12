import { useState, useEffect } from 'react'
import { Button } from '@/shared/components/ui/button'
import { getSessionSummary } from '@/core/services/cashSessionService'
import type { CashSession } from '@/shared/types'

interface CloseSessionFormProps {
  session: CashSession
  onClose: (actualAmount: number, notes?: string) => Promise<void>
}

interface Summary {
  cashIn: number
  cashOut: number
  cashSales: number
  cashExpenses: number
  refunds: number
  theoreticalAmount: number
}

export function CloseSessionForm({ session, onClose }: CloseSessionFormProps) {
  const [summary, setSummary] = useState<Summary | null>(null)
  const [actualAmount, setActualAmount] = useState(0)
  const [notes, setNotes] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    getSessionSummary(session).then((s) => {
      setSummary(s)
      setActualAmount(Math.max(0, s.theoreticalAmount))
    })
  }, [session])

  const discrepancy = summary ? actualAmount - summary.theoreticalAmount : 0

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    if (actualAmount < 0) {
      setError('Le montant compté ne peut pas être négatif.')
      return
    }

    setSaving(true)
    try {
      await onClose(actualAmount, notes.trim() || undefined)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setSaving(false)
    }
  }

  if (!summary) {
    return <div className="text-slate-500">Calcul en cours...</div>
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border border-slate-200 bg-white p-6">
      <h2 className="text-lg font-semibold text-slate-900">Clôturer la caisse</h2>

      <div className="space-y-2 rounded-md bg-slate-50 p-4">
        <div className="flex justify-between text-sm">
          <span className="text-slate-600">Fond de caisse (ouverture)</span>
          <span className="font-medium">{session.openingAmount.toLocaleString('fr-FR')} FC</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-slate-600">+ Ventes espèces</span>
          <span className="font-medium text-green-600">
            {summary.cashSales.toLocaleString('fr-FR')} FC
          </span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-slate-600">− Dépenses espèces</span>
          <span className="font-medium text-red-600">
            {summary.cashExpenses.toLocaleString('fr-FR')} FC
          </span>
        </div>

        {/* ✅ Remboursements (annulations) */}
        {summary.refunds > 0 && (
          <div className="flex justify-between text-sm">
            <span className="text-slate-600">− Remboursements (annulations)</span>
            <span className="font-medium text-red-600">
              {summary.refunds.toLocaleString('fr-FR')} FC
            </span>
          </div>
        )}

          {/* NOUVEAU : Apports et retraits */}
        {summary.cashIn > 0 && (
          <div className="flex justify-between text-sm">
            <span className="text-slate-600">+ Apports de caisse</span>
            <span className="font-medium text-green-600">
              {summary.cashIn.toLocaleString('fr-FR')} FC
            </span>
          </div>
        )}
        {summary.cashOut > 0 && (
          <div className="flex justify-between text-sm">
            <span className="text-slate-600">− Retraits de caisse</span>
            <span className="font-medium text-red-600">
              {summary.cashOut.toLocaleString('fr-FR')} FC
            </span>
          </div>
        )}
        <div className="mt-2 flex justify-between border-t border-slate-300 pt-2 text-base font-bold">
          <span>Solde théorique</span>
          <span className="text-blue-600">
            {summary.theoreticalAmount.toLocaleString('fr-FR')} FC
          </span>
        </div>
        {summary.theoreticalAmount < 0 && (
          <div className="mt-3 rounded-md border border-orange-200 bg-orange-50 p-3 text-sm text-orange-700">
            <p className="font-medium">⚠️ Solde théorique négatif</p>
            <p className="mt-1">
              Les dépenses en espèces dépassent les entrées. Vérifiez vos dépenses avant de clôturer.
              La clôture reste possible, mais l'écart sera enregistré.
            </p>
          </div>
        )}

        {summary.refunds > 0 && (
          <div className="mt-3 rounded-md border border-orange-200 bg-orange-50 p-3 text-sm text-orange-700">
            <p className="font-medium">🔄 Annulations aujourd'hui</p>
            <p className="mt-1">
              {summary.refunds.toLocaleString('fr-FR')} FC ont été remboursés suite à des annulations
              de ventes. Ces montants sont déjà déduits du solde théorique.
            </p>
          </div>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700">
          Montant réellement compté (FC) *
        </label>
        <input
          type="number"
          min="0"
          step="1"
          value={actualAmount}
          onChange={(e) => setActualAmount(Number(e.target.value))}
          className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-lg focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      </div>

      <div
        className={`rounded-md p-4 ${
          discrepancy === 0
            ? 'bg-green-50 text-green-700'
            : discrepancy > 0
            ? 'bg-blue-50 text-blue-700'
            : 'bg-red-50 text-red-700'
        }`}
      >
        <div className="flex justify-between text-sm font-medium">
          <span>Écart</span>
          <span>
            {discrepancy > 0 ? '+' : ''}
            {discrepancy.toLocaleString('fr-FR')} FC
          </span>
        </div>
        <p className="mt-1 text-xs">
          {discrepancy === 0
            ? 'Caisse parfaitement équilibrée'
            : discrepancy > 0
            ? 'Excédent de caisse'
            : 'Manque en caisse'}
        </p>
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
        <Button type="submit" disabled={saving}>
          {saving ? 'Clôture...' : 'Clôturer la caisse'}
        </Button>
      </div>
    </form>
  )
}