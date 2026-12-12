import { useState, useEffect } from 'react'
import { Download, Printer, TrendingUp, TrendingDown, Wallet, ShoppingCart } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card'
import { Pagination } from '@/shared/components/Pagination'
import { usePagination } from '@/shared/hooks/usePagination'
import { useReports, type ReportPeriod } from '@/shared/hooks/useReports'
import { downloadCSV, printReport } from '@/shared/lib/exportUtils'

const PERIODS: { value: ReportPeriod; label: string }[] = [
  { value: 'day', label: 'Jour' },
  { value: 'week', label: 'Semaine' },
  { value: 'month', label: 'Mois' },
  { value: 'year', label: 'Année' },
]

export function ReportsPage() {
  const [period, setPeriod] = useState<ReportPeriod>('day')
  const { data, isLoading } = useReports(period)

  const salesPagination = usePagination(data?.sales ?? [], 15)
  const expensesPagination = usePagination(data?.expenses ?? [], 15)

  const { resetPage: resetSalesPage } = salesPagination
  const { resetPage: resetExpensesPage } = expensesPagination

  useEffect(() => {
    resetSalesPage()
    resetExpensesPage()
  }, [period, resetSalesPage, resetExpensesPage])

  if (isLoading || !data) {
    return <div className="p-6 text-slate-500">Chargement...</div>
  }

  const { summary, sales, expenses, products, range } = data

  function exportSalesCSV() {
    const rows = sales.flatMap((sale) =>
      sale.items.map((item) => ({
        'N° vente': sale.saleNumber,
        Date: new Date(sale.createdAt).toLocaleString('fr-FR'),
        Produit: item.productName,
        Quantité: item.quantity,
        'Prix unitaire': item.unitPrice,
        'Sous-total': item.subtotal,
        'Mode paiement': sale.isCredit ? 'Crédit' : 'Espèces',
        'Montant reçu': sale.amountReceived,
        Monnaie: sale.change,
        Statut: sale.status === 'cancelled' ? 'Annulée' : 'Payée',
      }))
    )
    downloadCSV(`ventes-${period}.csv`, rows)
  }

  function exportExpensesCSV() {
    const rows = expenses.map((e) => ({
      Date: new Date(e.date).toLocaleDateString('fr-FR'),
      Libellé: e.label,
      Montant: e.amount,
      'Mode paiement': e.paymentMethod === 'cash' ? 'Espèces' : 'Crédit',
      Notes: e.notes ?? '',
    }))
    downloadCSV(`depenses-${period}.csv`, rows)
  }

  function exportStockCSV() {
    const rows = products.map((p) => ({
      Nom: p.name,
      SKU: p.sku ?? '',
      Stock: p.stockQuantity,
      Unité: p.unit,
      'Prix achat': p.purchasePrice,
      'Prix vente': p.sellingPrice,
      'Valeur achat': p.purchasePrice * p.stockQuantity,
      'Valeur vente': p.sellingPrice * p.stockQuantity,
    }))
    downloadCSV('stock.csv', rows)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Rapports</h1>
          <p className="mt-2 text-slate-600">{range.label}</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-md border border-slate-300 bg-white">
            {PERIODS.map((p) => (
              <button
                key={p.value}
                onClick={() => setPeriod(p.value)}
                className={`px-4 py-2 text-sm font-medium transition-colors ${
                  period === p.value
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <Button variant="outline" onClick={printReport}>
            <Printer className="mr-2 h-4 w-4" />
            Imprimer
          </Button>
        </div>
      </div>

      <div className="hidden print:block">
        <h1 className="text-2xl font-bold">Rapport {range.label}</h1>
      </div>

      {/* Résumé */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Chiffre d'affaires</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {summary.revenue.toLocaleString('fr-FR')} FC
            </div>
            <p className="mt-1 text-xs text-slate-500">Encaissé en espèces</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Bénéfice</CardTitle>
            <TrendingUp className={`h-4 w-4 ${summary.profit >= 0 ? 'text-blue-600' : 'text-red-600'}`} />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${summary.profit >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
              {summary.profit.toLocaleString('fr-FR')} FC
            </div>
            <p className="mt-1 text-xs text-slate-500">CA − coût − dépenses</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Dépenses</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {summary.expenses.toLocaleString('fr-FR')} FC
            </div>
            <p className="mt-1 text-xs text-slate-500">Sur la période</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Ventes</CardTitle>
            <ShoppingCart className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">{summary.salesCount}</div>
            <p className="mt-1 text-xs text-slate-500">
              Panier moyen : {Math.round(summary.averageBasket).toLocaleString('fr-FR')} FC
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Crédits */}
      {summary.creditSales > 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wallet className="h-5 w-5 text-orange-600" />
                <span className="text-sm font-medium text-slate-700">Ventes à crédit sur la période</span>
              </div>
              <span className="text-lg font-bold text-orange-600">
                {summary.creditSales.toLocaleString('fr-FR')} FC
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Top produits */}
      <Card>
        <CardHeader>
          <CardTitle>Produits les plus vendus</CardTitle>
        </CardHeader>
        <CardContent>
          {summary.topProducts.length === 0 ? (
            <p className="text-sm text-slate-500">Aucune vente sur la période.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-slate-600">
                  <th className="py-2">Produit</th>
                  <th className="py-2 text-right">Quantité</th>
                  <th className="py-2 text-right">Revenu</th>
                </tr>
              </thead>
              <tbody>
                {summary.topProducts.map((p, i) => (
                  <tr key={i} className="border-b border-slate-100">
                    <td className="py-2">{p.name}</td>
                    <td className="py-2 text-right">{p.quantity}</td>
                    <td className="py-2 text-right font-medium">
                      {p.revenue.toLocaleString('fr-FR')} FC
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>

      {/* Historique des ventes */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Historique des ventes ({sales.length})</CardTitle>
          <Button variant="outline" size="sm" onClick={exportSalesCSV} className="print:hidden">
            <Download className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
        </CardHeader>
        <CardContent>
          {sales.length === 0 ? (
            <p className="text-sm text-slate-500">Aucune vente sur la période.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-slate-600">
                  <th className="py-2">N°</th>
                  <th className="py-2">Date</th>
                  <th className="py-2">Mode</th>
                  <th className="py-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {salesPagination.paginatedItems.map((s) => (
                  <tr key={s.id} className="border-b border-slate-100">
                    <td className="py-2 font-mono text-xs">{s.saleNumber}</td>
                    <td className="py-2">{new Date(s.createdAt).toLocaleString('fr-FR')}</td>
                    <td className="py-2">
                      <span className={s.isCredit ? 'text-orange-600' : 'text-green-600'}>
                        {s.isCredit ? 'Crédit' : 'Espèces'}
                      </span>
                    </td>
                    <td className="py-2 text-right font-medium">
                      {s.total.toLocaleString('fr-FR')} FC
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {sales.length > 0 && (
            <div className="mt-4 print:hidden">
              <Pagination
                currentPage={salesPagination.currentPage}
                totalPages={salesPagination.totalPages}
                totalItems={salesPagination.totalItems}
                pageSize={salesPagination.pageSize}
                onPageChange={salesPagination.setPage}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Rapport des dépenses */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Dépenses ({expenses.length})</CardTitle>
          <Button variant="outline" size="sm" onClick={exportExpensesCSV} className="print:hidden">
            <Download className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
        </CardHeader>
        <CardContent>
          {expenses.length === 0 ? (
            <p className="text-sm text-slate-500">Aucune dépense sur la période.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-slate-600">
                  <th className="py-2">Date</th>
                  <th className="py-2">Libellé</th>
                  <th className="py-2 text-right">Montant</th>
                </tr>
              </thead>
              <tbody>
                {expensesPagination.paginatedItems.map((e) => (
                  <tr key={e.id} className="border-b border-slate-100">
                    <td className="py-2">{new Date(e.date).toLocaleDateString('fr-FR')}</td>
                    <td className="py-2">{e.label}</td>
                    <td className="py-2 text-right font-medium text-red-600">
                      {e.amount.toLocaleString('fr-FR')} FC
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {expenses.length > 0 && (
            <div className="mt-4 print:hidden">
              <Pagination
                currentPage={expensesPagination.currentPage}
                totalPages={expensesPagination.totalPages}
                totalItems={expensesPagination.totalItems}
                pageSize={expensesPagination.pageSize}
                onPageChange={expensesPagination.setPage}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Rapport des stocks */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>État du stock</CardTitle>
          <Button variant="outline" size="sm" onClick={exportStockCSV} className="print:hidden">
            <Download className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
        </CardHeader>
        <CardContent>
          <div className="mb-4 grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-slate-500">Valeur d'achat</p>
              <p className="text-lg font-bold text-slate-900">
                {products
                  .reduce((sum, p) => sum + p.purchasePrice * p.stockQuantity, 0)
                  .toLocaleString('fr-FR')} FC
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Valeur de vente</p>
              <p className="text-lg font-bold text-slate-900">
                {products
                  .reduce((sum, p) => sum + p.sellingPrice * p.stockQuantity, 0)
                  .toLocaleString('fr-FR')} FC
              </p>
            </div>
          </div>
          <p className="text-sm text-slate-600">
            {products.filter((p) => p.stockQuantity <= p.alertThreshold && p.isActive).length} produit(s) en alerte de stock
          </p>
        </CardContent>
      </Card>
    </div>
  )
}