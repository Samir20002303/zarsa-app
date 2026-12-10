import { useEffect, useRef } from 'react'
import { Button } from '@/shared/components/ui/button'
import type { Sale, Settings } from '@/shared/types'

interface ReceiptProps {
  sale: Sale
  settings: Settings | undefined
  onClose: () => void
}

export function Receipt({ sale, settings, onClose }: ReceiptProps) {
  const printRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const timer = setTimeout(() => {
      window.print()
    }, 500)
    return () => clearTimeout(timer)
  }, [])

  const shopName = settings?.shopName ?? 'Mon Commerce'
  const shopAddress = settings?.shopAddress ?? ''
  const shopPhone = settings?.shopPhone ?? ''
  const footer = settings?.receiptFooter ?? 'Merci de votre visite !'

  // ✅ Calculer les bonus
  const bonusItems = sale.items.filter(
    (item) => (item.quantityToGive ?? item.quantity) > item.quantity
  )

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-sm rounded-lg bg-white shadow-xl">
        <div className="max-h-[80vh] overflow-y-auto p-4" ref={printRef}>
          <div className="text-center">
            <h2 className="text-lg font-bold">{shopName}</h2>
            {shopAddress && <p className="text-xs text-slate-600">{shopAddress}</p>}
            {shopPhone && <p className="text-xs text-slate-600">Tél: {shopPhone}</p>}
          </div>

          <div className="my-3 border-t border-dashed border-slate-300" />

          <div className="text-xs">
            <div className="flex justify-between">
              <span>N° {sale.saleNumber}</span>
              <span>{new Date(sale.createdAt).toLocaleString('fr-FR')}</span>
            </div>
          </div>

          <div className="my-2 border-t border-dashed border-slate-300" />

          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="py-1 text-left">Produit</th>
                <th className="py-1 text-right">Qté</th>
                <th className="py-1 text-right">Prix</th>
                <th className="py-1 text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {sale.items.map((item) => {
                const toGive = item.quantityToGive ?? item.quantity
                const offered = toGive - item.quantity

                return (
                  <tr key={item.id}>
                    <td className="py-1 text-left">
                      {item.productName}
                      {item.unitSold && (
                        <span className="block text-[10px] text-slate-500">
                          ({item.unitSold})
                        </span>
                      )}
                    </td>
                    {/* ✅ Affiche la quantité à donner (avec bonus) */}
                    <td className="py-1 text-right">
                      {offered > 0 ? (
                        <>
                          <div className="font-bold">{toGive}</div>
                          <div className="text-[10px] text-green-600">
                            ({item.quantity} + {offered})
                          </div>
                        </>
                      ) : (
                        item.quantity
                      )}
                    </td>
                    <td className="py-1 text-right">
                      {item.unitPrice.toLocaleString('fr-FR')}
                    </td>
                    <td className="py-1 text-right">
                      {item.subtotal.toLocaleString('fr-FR')}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>

          {/* ✅ Section bonus */}
          {bonusItems.length > 0 && (
            <div className="my-2 rounded-md border-2 border-orange-300 bg-orange-50 p-2">
              <p className="text-center text-xs font-bold text-orange-700">
                🎁 À DONNER AU CLIENT
              </p>
              <ul className="mt-1 space-y-0.5 text-xs text-orange-800">
                {bonusItems.map((item) => {
                  const toGive = item.quantityToGive ?? item.quantity
                  const offered = toGive - item.quantity
                  return (
                    <li key={item.id} className="flex justify-between">
                      <span>{item.productName}</span>
                      <span className="font-bold">
                        {toGive} {item.unitSold}
                        <span className="ml-1 font-normal">
                          (dont {offered} offert{offered > 1 ? 's' : ''})
                        </span>
                      </span>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}

          <div className="my-2 border-t border-dashed border-slate-300" />

          <div className="space-y-1 text-xs">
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
            <div className="flex justify-between text-sm font-bold">
              <span>TOTAL</span>
              <span>{sale.total.toLocaleString('fr-FR')} FC</span>
            </div>
          </div>

          {!sale.isCredit ? (
            <div className="my-2 space-y-1 border-t border-dashed border-slate-300 pt-2 text-xs">
              <div className="flex justify-between">
                <span>Reçu</span>
                <span>{sale.amountReceived.toLocaleString('fr-FR')} FC</span>
              </div>
              <div className="flex justify-between">
                <span>Monnaie</span>
                <span>{sale.change.toLocaleString('fr-FR')} FC</span>
              </div>
              <div className="flex justify-between">
                <span>Paiement</span>
                <span>Espèces</span>
              </div>
            </div>
          ) : (
            <div className="my-2 border-t border-dashed border-slate-300 pt-2 text-center text-xs">
              <p className="font-medium text-orange-600">VENDU À CRÉDIT</p>
            </div>
          )}

          <div className="my-2 border-t border-dashed border-slate-300 pt-2 text-center text-xs">
            <p>{footer}</p>
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-200 p-3">
          <Button variant="outline" onClick={() => window.print()}>
            Imprimer
          </Button>
          <Button onClick={onClose}>Fermer</Button>
        </div>
      </div>
    </div>
  )
}