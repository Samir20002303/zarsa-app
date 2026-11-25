import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/core/database'
import {
  openCashSession,
  closeCashSession,
  getSessionSummary,
} from '@/core/services/cashSessionService'

export function useCashSessions() {
  const sessions = useLiveQuery(
    () => db.cashSessions.orderBy('openedAt').reverse().toArray(),
    []
  )
  const openSession = useLiveQuery(async () => {
    const all = await db.cashSessions.toArray()
    return all.find((s) => !s.closedAt)
  }, [])

  return {
    sessions: sessions ?? [],
    openSession,
    isLoading: sessions === undefined,
    open: openCashSession,
    close: closeCashSession,
    getSummary: getSessionSummary,
  }
}