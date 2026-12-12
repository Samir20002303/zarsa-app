import type { CashSession } from '@/shared/types'

interface SessionHistoryProps {
  sessions: CashSession[]
}

export function SessionHistory({ sessions }: SessionHistoryProps) {
  if (sessions.length === 0) {
    return null
  }

  return (
    <div className="space-y-3">
      <h2 className="text-lg font-semibold text-slate-900">Historique des clôtures</h2>
      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="w-full">
          <thead className="bg-slate-50 text-left text-sm font-medium text-slate-600">
            <tr>
              <th className="px-4 py-3">Date clôture</th>
              <th className="px-4 py-3 text-right">Ouverture</th>
              <th className="px-4 py-3 text-right">Théorique</th>
              <th className="px-4 py-3 text-right">Compté</th>
              <th className="px-4 py-3 text-right">Annulations</th>
              <th className="px-4 py-3 text-right">Écart</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {sessions.map((s) => (
              <tr key={s.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 text-sm text-slate-600">
                  {s.closedAt ? new Date(s.closedAt).toLocaleString('fr-FR') : '—'}
                </td>
                <td className="px-4 py-3 text-right text-slate-700">
                  {s.openingAmount.toLocaleString('fr-FR')} FC
                </td>
                <td className="px-4 py-3 text-right text-slate-700">
                  {s.theoreticalAmount?.toLocaleString('fr-FR') ?? '—'} FC
                </td>
                <td className="px-4 py-3 text-right text-slate-700">
                  {s.actualAmount?.toLocaleString('fr-FR') ?? '—'} FC
                </td>
                <td className="px-4 py-3 text-right">
                  {(s.refunds ?? 0) > 0 ? (
                    <span className="font-medium text-orange-600">
                      -{(s.refunds ?? 0).toLocaleString('fr-FR')} FC
                    </span>
                  ) : (
                    <span className="text-slate-400">—</span>
                  )}
                </td>
                <td className="px-4 py-3 text-right">
                  <span
                    className={`font-medium ${
                      (s.discrepancy ?? 0) === 0
                        ? 'text-green-600'
                        : (s.discrepancy ?? 0) > 0
                        ? 'text-blue-600'
                        : 'text-red-600'
                    }`}
                  >
                    {(s.discrepancy ?? 0) > 0 ? '+' : ''}
                    {(s.discrepancy ?? 0).toLocaleString('fr-FR')} FC
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}