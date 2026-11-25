import { useState, useEffect } from 'react'
import { CreditCard, CheckCircle2, Clock, AlertCircle } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card'
import { checkSubscription, type SubscriptionInfo } from '@/core/services/subscriptionService'

export function SubscriptionPage() {
  const [info, setInfo] = useState<SubscriptionInfo | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    checkSubscription()
      .then(setInfo)
      .finally(() => setIsLoading(false))
  }, [])

  if (isLoading) {
    return <div className="p-6 text-slate-500">Chargement...</div>
  }

  const statusConfig = {
    trial: {
      label: 'Essai gratuit',
      icon: Clock,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
    },
    active: {
      label: 'Abonnement actif',
      icon: CheckCircle2,
      color: 'text-green-600',
      bg: 'bg-green-50',
    },
    expired: {
      label: 'Abonnement expiré',
      icon: AlertCircle,
      color: 'text-red-600',
      bg: 'bg-red-50',
    },
  }

  const status = info?.status ?? 'active'
  const config = statusConfig[status]
  const Icon = config.icon

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Abonnement</h1>
        <p className="mt-2 text-slate-600">
          Gérez votre abonnement au logiciel POS.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Icon className={`h-5 w-5 ${config.color}`} />
            {config.label}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {info?.endDate && (
            <div>
              <p className="text-sm text-slate-600">Date de fin</p>
              <p className="text-lg font-medium text-slate-900">
                {new Date(info.endDate).toLocaleDateString('fr-FR')}
              </p>
              {info.daysRemaining !== null && (
                <p className="mt-1 text-sm text-slate-500">
                  {info.daysRemaining > 0
                    ? `${info.daysRemaining} jour${info.daysRemaining > 1 ? 's' : ''} restant${info.daysRemaining > 1 ? 's' : ''}`
                    : 'Expiré'}
                </p>
              )}
            </div>
          )}

          <div className={`rounded-md ${config.bg} p-4`}>
            <p className={`text-sm ${config.color}`}>
              {status === 'trial' && "Votre période d'essai est en cours. Passez à l'abonnement pour continuer à utiliser le logiciel."}
              {status === 'active' && "Votre abonnement est actif. Merci de votre confiance !"}
              {status === 'expired' && "Votre abonnement a expiré. Renouvelez-le pour continuer à utiliser le logiciel."}
            </p>
          </div>

          <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm font-medium text-slate-900">Abonnement mensuel</p>
            <p className="mt-1 text-2xl font-bold text-blue-600">5 000 FC / mois</p>
            <p className="mt-1 text-xs text-slate-500">
              Paiement par mobile money (MVola, Huri Money) ou espèces.
            </p>
            <Button className="mt-3 w-full" disabled>
              <CreditCard className="mr-2 h-4 w-4" />
              Payer 5 000 FC (bientôt disponible)
            </Button>
            <p className="mt-2 text-center text-xs text-slate-400">
              Contactez-nous pour activer votre abonnement.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}