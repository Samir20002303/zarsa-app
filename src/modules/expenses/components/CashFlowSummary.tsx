import { ArrowDownCircle, ArrowUpCircle, Wallet } from 'lucide-react'
import { useCashFlow } from '@/shared/hooks/useCashFlow'

export function CashFlowSummary() {
  const { cashSales, cashExpenses, balance, isLoading } = useCashFlow()

  if (isLoading) {
    return <div className="text-sm text-slate-500">Chargement...</div>
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <div className="rounded-lg border border-green-200 bg-green-50 p-4">
        <div className="flex items-center gap-2">
          <ArrowDownCircle className="h-5 w-5 text-green-600" />
          <p className="text-sm font-medium text-green-700">Encaissements</p>
        </div>
        <p className="mt-2 text-2xl font-bold text-green-700">
          {cashSales.toLocaleString('fr-FR')} FC
        </p>
        <p className="mt-1 text-xs text-green-600">Ventes en espèces</p>
      </div>

      <div className="rounded-lg border border-red-200 bg-red-50 p-4">
        <div className="flex items-center gap-2">
          <ArrowUpCircle className="h-5 w-5 text-red-600" />
          <p className="text-sm font-medium text-red-700">Sorties</p>
        </div>
        <p className="mt-2 text-2xl font-bold text-red-700">
          {cashExpenses.toLocaleString('fr-FR')} FC
        </p>
        <p className="mt-1 text-xs text-red-600">Dépenses en espèces</p>
      </div>

      <div
        className={`rounded-lg border p-4 ${
          balance >= 0
            ? 'border-blue-200 bg-blue-50'
            : 'border-orange-200 bg-orange-50'
        }`}
      >
        <div className="flex items-center gap-2">
          <Wallet className={`h-5 w-5 ${balance >= 0 ? 'text-blue-600' : 'text-orange-600'}`} />
          <p className={`text-sm font-medium ${balance >= 0 ? 'text-blue-700' : 'text-orange-700'}`}>
            Solde théorique
          </p>
        </div>
        <p className={`mt-2 text-2xl font-bold ${balance >= 0 ? 'text-blue-700' : 'text-orange-700'}`}>
          {balance.toLocaleString('fr-FR')} FC
        </p>
        <p className={`mt-1 text-xs ${balance >= 0 ? 'text-blue-600' : 'text-orange-600'}`}>
          {balance >= 0 ? 'Trésorerie positive' : 'Trésorerie négative'}
        </p>
      </div>
    </div>
  )
}