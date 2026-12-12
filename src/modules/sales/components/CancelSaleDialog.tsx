import { useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { Textarea } from '@/shared/components/ui/textarea'
import { FormField } from '@/shared/components/FormField'
import type { Sale } from '@/shared/types'

interface CancelSaleDialogProps {
  sale: Sale
  onConfirm: (reason: string) => Promise<void>
  onClose: () => void
}

export function CancelSaleDialog({ sale, onConfirm, onClose }: CancelSaleDialogProps) {
  const [reason, setReason] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function handleConfirm() {
    setError(null)
    setSaving(true)
    try {
      await onConfirm(reason.trim())
    } catch (err) {
      setError((err as Error).message)
      setSaving(false)
    }
  }

  const refundMessage = sale.isCredit
    ? `La dette du client sera annulée (${sale.total.toLocaleString('fr-FR')} FC).`
    : `${sale.total.toLocaleString('fr-FR')} FC seront remboursés en espèces.`

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-lg bg-white shadow-xl">
        <div className="flex items-center gap-2 border-b border-slate-200 p-4">
          <AlertTriangle className="h-5 w-5 text-red-600" />
          <h3 className="text-lg font-semibold text-slate-900">Annuler la vente</h3>
        </div>

        <div className="space-y-3 p-4">
          <p className="text-sm text-slate-700">
            Êtes-vous sûr de vouloir annuler la vente{' '}
            <strong>{sale.saleNumber}</strong> ?
          </p>
          <p className="text-sm text-slate-600">
            Le stock sera remis. {refundMessage}
          </p>

          <FormField label="Raison (optionnel)">
            <Textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={2}
              placeholder="Ex: Client a changé d'avis, produit défectueux..."
            />
          </FormField>

          {error && (
            <div className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</div>
          )}
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-200 p-4">
          <Button variant="outline" onClick={onClose} disabled={saving}>
            Retour
          </Button>
          <Button variant="destructive" onClick={handleConfirm} disabled={saving}>
            {saving ? 'Annulation...' : "Confirmer l'annulation"}
          </Button>
        </div>
      </div>
    </div>
  )
}