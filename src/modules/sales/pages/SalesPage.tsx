import { useState } from 'react'
import { Receipt, Eye, Search } from 'lucide-react'
import { useSales } from '@/shared/hooks/useSales'
import { useSettings } from '@/shared/hooks/useSettings'
import { useCustomers } from '@/shared/hooks/useCustomers'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { Badge } from '@/shared/components/ui/badge'
import { Card } from '@/shared/components/ui/card'
import { Receipt as ReceiptComponent } from '@/modules/cash-register/components/Receipt'
import type { Sale } from '@/shared/types'

export function SalesPage() {
  const { sales, isLoading } = useSales()
  const { settings } = useSettings()
  const { customers } = useCustomers()

  const [search, setSearch] = useState('')
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null)

  // Map customerId → nom
  const customerName = (customerId?: string) => {
    if (!customerId) return 'Anonyme'
    const c = customers.find((c) => c.id === customerId)
    return c?.name ?? 'Client supprimé'
  }

  const filtered = sales.filter((sale) => {
    if (!search.trim()) return true
    const q = search.toLowerCase()
    return (
      sale.saleNumber.toLowerCase().includes(q) ||
      customerName(sale.customerId).toLowerCase().includes(q) ||
      sale.items.some((item) => item.productName.toLowerCase().includes(q))
    )
  })

  if (isLoading) {
    return <div className="p-6 text-slate-500">Chargement...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Ventes</h1>
          <p className="mt-1 text-slate-600">
            {filtered.length} vente{filtered.length > 1 ? 's' : ''} affichée{filtered.length > 1 ? 's' : ''}
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            placeholder="Rechercher (n°, client, produit...)"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card className="p-8 text-center text-slate-500">
          Aucune vente trouvée.
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-left text-xs font-medium uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">N° vente</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Client</th>
                  <th className="px-4 py-3 text-right">Total</th>
                  <th className="px-4 py-3">Paiement</th>
                  <th className="px-4 py-3">Statut</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((sale) => (
                  <tr key={sale.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {sale.saleNumber}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {new Date(sale.createdAt).toLocaleString('fr-FR')}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {customerName(sale.customerId)}
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-slate-900">
                      {sale.total.toLocaleString('fr-FR')} FC
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {sale.paymentMethod}
                    </td>
                    <td className="px-4 py-3">
                      {sale.isCredit ? (
                        <Badge variant="destructive">À crédit</Badge>
                      ) : (
                        <Badge variant="secondary">Payée</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedSale(sale)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {selectedSale && (
        <SaleDetailDialog
          sale={selectedSale}
          settings={settings}
          customerName={customerName(selectedSale.customerId)}
          onClose={() => setSelectedSale(null)}
        />
      )}
    </div>
  )
}

interface SaleDetailDialogProps {
  sale: Sale
  settings: ReturnType<typeof useSettings>['settings']
  customerName: string
  onClose: () => void
}

function SaleDetailDialog({ sale, settings, customerName, onClose }: SaleDetailDialogProps) {
  const [showReceipt, setShowReceipt] = useState(false)

  if (showReceipt) {
    return (
      <ReceiptComponent
        sale={sale}
        settings={settings}
        onClose={() => setShowReceipt(false)}
      />
    )
  }
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg rounded-lg bg-white shadow-xl">
        <div className="border-b border-slate-200 p-4">
          <h2 className="text-lg font-semibold text-slate-900">
            Vente {sale.saleNumber}
          </h2>
          <p className="text-sm text-slate-500">
            {new Date(sale.createdAt).toLocaleString('fr-FR')} — {customerName}
          </p>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-4">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-xs uppercase text-slate-500">
                <th className="py-2">Produit</th>
                <th className="py-2 text-right">Qté</th>
                <th className="py-2 text-right">Prix</th>
                <th className="py-2 text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {sale.items.map((item) => (
                <tr key={item.id} className="border-b border-slate-100">
                  <td className="py-2">{item.productName}</td>
                  <td className="py-2 text-right">{item.quantity}</td>
                  <td className="py-2 text-right">{item.unitPrice.toLocaleString('fr-FR')}</td>
                  <td className="py-2 text-right">{item.subtotal.toLocaleString('fr-FR')}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-4 space-y-1 text-sm">
            <div className="flex justify-between">
              <span>Sous-total</span>
              <span>{sale.subtotal.toLocaleString('fr-FR')} FC</span>
            </div>
            {sale.discount > 0 && (
              <div className="flex justify-between">
                <span>Remise</span>
                <span>-{sale.discount.toLocaleString('fr-FR')} FC</span>
              </div>
            )}
            <div className="flex justify-between font-bold">
              <span>Total</span>
              <span>{sale.total.toLocaleString('fr-FR')} FC</span>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-200 p-4">
          <Button
            variant="outline"
            onClick={() => {
              // Remplacer le dialog par le reçu
              setShowReceipt(true)
            }}
          >
            <Receipt className="mr-2 h-4 w-4" />
            Reçu
          </Button>
          <Button onClick={onClose}>Fermer</Button>
        </div>

        {showReceipt && (
          <ReceiptComponent
            sale={sale}
            settings={settings}
            onClose={() => setShowReceipt(false)}
          />
        )}
      </div>
    </div>
  )
}