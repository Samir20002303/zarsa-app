import { useState } from 'react'
import { ArrowLeft, Wallet, Plus } from 'lucide-react'
import { usePayments } from '@/shared/hooks/usePayments'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/core/database'
import { Button } from '@/shared/components/ui/button'
import { PaymentForm } from './PaymentForm'
import type { Customer } from '@/shared/types'

interface CustomerDetailProps {
  customer: Customer
  onBack: () => void
}

export function CustomerDetail({ customer, onBack }: CustomerDetailProps) {
  const { payments } = usePayments(customer.id)
  const sales = useLiveQuery(
    () => db.sales.where('customerId').equals(customer.id).reverse().sortBy('createdAt'),
    [customer.id]
  )
  const [showPayment, setShowPayment] = useState(false)

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-slate-900">{customer.name}</h1>
          <p className="text-slate-600">
            {customer.phone ?? 'Pas de téléphone'} · {customer.address ?? 'Pas d\'adresse'}
          </p>
        </div>
      </div>

      <div className="rounded-lg border border-orange-200 bg-orange-50 p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-orange-700">Crédit restant à payer</p>
            <p className="mt-1 text-3xl font-bold text-orange-700">
              {customer.balance.toLocaleString('fr-FR')} FC
            </p>
          </div>
          {customer.balance > 0 && (
            <Button onClick={() => setShowPayment(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Enregistrer un paiement
            </Button>
          )}
        </div>
      </div>

      {showPayment && (
        <PaymentForm
          customer={customer}
          onClose={() => setShowPayment(false)}
        />
      )}

      <div>
        <h2 className="mb-3 text-lg font-semibold text-slate-900">Historique des paiements</h2>
        {!payments || payments.length === 0 ? (
          <div className="rounded-lg border border-slate-200 bg-white p-6 text-center text-slate-500">
            <Wallet className="mx-auto h-8 w-8 text-slate-300" />
            <p className="mt-2 text-sm">Aucun paiement enregistré</p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
            <table className="w-full">
              <thead className="bg-slate-50 text-left text-sm font-medium text-slate-600">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3 text-right">Montant</th>
                  <th className="px-4 py-3">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {payments.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {new Date(p.createdAt).toLocaleString('fr-FR')}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <span className={
                        p.type === 'payment' ? 'text-green-600 font-medium' :
                        p.type === 'refund' ? 'text-red-600 font-medium' :
                        'text-slate-600'
                      }>
                        {p.type === 'payment' ? 'Paiement' : p.type === 'refund' ? 'Remboursement' : 'Ajustement'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-medium">
                      {p.type === 'refund' ? '-' : '+'}{p.amount.toLocaleString('fr-FR')} FC
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">{p.notes ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div>
        <h2 className="mb-3 text-lg font-semibold text-slate-900">Ventes à crédit</h2>
        {!sales || sales.filter((s) => s.isCredit).length === 0 ? (
          <div className="rounded-lg border border-slate-200 bg-white p-6 text-center text-slate-500">
            <p className="text-sm">Aucune vente à crédit pour ce client</p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
            <table className="w-full">
              <thead className="bg-slate-50 text-left text-sm font-medium text-slate-600">
                <tr>
                  <th className="px-4 py-3">N° Vente</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3 text-right">Montant</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {sales.filter((s) => s.isCredit).map((s) => (
                  <tr key={s.id}>
                    <td className="px-4 py-3 font-medium text-slate-900">{s.saleNumber}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {new Date(s.createdAt).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-orange-600">
                      {s.total.toLocaleString('fr-FR')} FC
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}