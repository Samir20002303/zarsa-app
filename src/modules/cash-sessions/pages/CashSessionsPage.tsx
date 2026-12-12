/* eslint-disable react-hooks/static-components */
import { useState } from 'react'
import { Lock, Unlock } from 'lucide-react'
import { useCashSessions } from '@/shared/hooks/useCashSessions'
import { OpenSessionForm } from '../components/OpenSessionForm'
import { CloseSessionForm } from '../components/CloseSessionForm'
import { SessionHistory } from '../components/SessionHistory'
import { CashMovementForm } from '../components/CashMovementForm'
import { db } from '@/core/database'
import { useLiveQuery } from 'dexie-react-hooks'


export function CashSessionsPage() {
  const { sessions, openSession, isLoading, open, close } = useCashSessions()
  const [showOpen, setShowOpen] = useState(false)
  const [showMovement, setShowMovement] = useState(false)

  if (isLoading) {
    return <div className="p-6 text-slate-500">Chargement...</div>
  }

  async function handleOpen(openingAmount: number, notes?: string) {
    await open(openingAmount, notes)
    setShowOpen(false)
  }

  async function handleClose(actualAmount: number, notes?: string) {
    if (!openSession) return
    await close(openSession.id, actualAmount, notes)
  }
  function SessionRefundsBadge({ sessionId }: { sessionId: string }) {
    const refunds = useLiveQuery(
      () =>
        db.cashMovements
          .where('sessionId')
          .equals(sessionId)
          .filter((m) => m.type === 'out' && m.reason?.includes('Remboursement'))
          .toArray(),
      [sessionId]
    )

    if (!refunds || refunds.length === 0) return null

    const total = refunds.reduce((sum, m) => sum + m.amount, 0)

    return (
      <p className="mt-1 text-sm text-orange-600">
        🔄 {refunds.length} annulation{refunds.length > 1 ? 's' : ''} · -
        {total.toLocaleString('fr-FR')} FC
      </p>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Clôture de caisse</h1>
        <p className="mt-2 text-slate-600">
          Ouvrez et clôturez votre caisse quotidienne.
        </p>
      </div>

      {openSession ? (
        <>
          <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
            <div className="flex items-center gap-2">
              <Unlock className="h-5 w-5 text-blue-600" />
              <span className="font-medium text-blue-700">Caisse ouverte</span>
            </div>
            <p className="mt-1 text-sm text-blue-600">
              Ouverte le {new Date(openSession.openedAt).toLocaleString('fr-FR')}
              {' · '}
              Fond de caisse : {openSession.openingAmount.toLocaleString('fr-FR')} FC
            </p>
             <SessionRefundsBadge sessionId={openSession.id} />
          </div>

          {/* Bouton mouvement de caisse */}
          <div className="flex justify-end">
            <button
              onClick={() => setShowMovement(!showMovement)}
              className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              {showMovement ? 'Annuler' : '+ Mouvement de caisse'}
            </button>
          </div>

          {showMovement && (
            <CashMovementForm
              sessionId={openSession.id}
              onSuccess={() => setShowMovement(false)}
              onCancel={() => setShowMovement(false)}
            />
          )}

          <CloseSessionForm session={openSession} onClose={handleClose} />
        </>
      ) : showOpen ? (
        <OpenSessionForm onOpen={handleOpen} />
      ) : (
        <div className="rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 p-12 text-center">
          <Lock className="mx-auto h-12 w-12 text-slate-400" />
          <p className="mt-4 text-slate-600">Aucune session ouverte</p>
          <button
            onClick={() => setShowOpen(true)}
            className="mt-4 rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
          >
            Ouvrir la caisse
          </button>
        </div>
      )}

      <SessionHistory sessions={sessions.filter((s) => s.closedAt)} />
    </div>
  )
}