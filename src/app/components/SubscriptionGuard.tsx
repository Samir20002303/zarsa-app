import { useEffect, useState } from 'react'
import { checkSubscription, type SubscriptionInfo } from '@/core/services/subscriptionService'

interface SubscriptionGuardProps {
  children: React.ReactNode
}

export function SubscriptionGuard({ children }: SubscriptionGuardProps) {
  const [info, setInfo] = useState<SubscriptionInfo | null>(null)

  useEffect(() => {
    checkSubscription().then(setInfo).catch(console.error)
  }, [])

  // MVP : toujours laisser passer (status = 'active' par défaut)
  if (info?.status === 'expired') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
        <div className="max-w-md rounded-lg bg-white p-8 text-center shadow-lg">
          <h1 className="text-2xl font-bold text-red-600">Abonnement expiré</h1>
          <p className="mt-2 text-slate-600">
            Votre abonnement a expiré. Contactez-nous pour le renouveler.
          </p>
        </div>
      </div>
    )
  }

  return <>{children}</>
}