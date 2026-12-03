
import { useEffect, useState } from 'react'
import {
  CheckCircle2,
  AlertCircle,
  Mail,
  Store,
  Shield,
  Clock,
  Info,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card'
import { useAuth } from '@/shared/contexts/AuthContext'
import { checkUserAccess, type UserAccessInfo } from '@/core/services/subscriptionService'

export function SubscriptionPage() {
  const { user } = useAuth()
  const [access, setAccess] = useState<UserAccessInfo | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!user) return

    checkUserAccess(user.uid)
      .then(setAccess)
      .finally(() => setIsLoading(false))
  }, [user])

  if (!user) {
    return <div className="p-6 text-slate-500">Utilisateur non connecté.</div>
  }

  if (isLoading) {
    return <div className="p-6 text-slate-500">Chargement...</div>
  }

  const isActive = access?.active ?? false

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
          Mon compte
        </h1>
        <p className="mt-2 text-slate-600">
          Gérez les informations de votre compte et découvrez les conditions
          d'utilisation de Zarsa POS.
        </p>
      </div>

      {/* Statut du compte */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {isActive ? (
              <>
                <CheckCircle2 className="h-5 w-5 text-green-600" />
                Compte actif
              </>
            ) : (
              <>
                <AlertCircle className="h-5 w-5 text-red-600" />
                Compte désactivé
              </>
            )}
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className={`rounded-md p-4 ${isActive ? 'bg-green-50' : 'bg-red-50'}`}>
            <p className={`text-sm ${isActive ? 'text-green-700' : 'text-red-700'}`}>
              {isActive
                ? 'Votre compte est actif. Vous pouvez actuellement utiliser les fonctionnalités de Zarsa POS.'
                : "Votre compte est désactivé. Veuillez contacter l'administrateur."}
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <Mail className="h-4 w-4 text-slate-400" />
              <div>
                <p className="text-xs text-slate-500">Email</p>
                <p className="text-sm font-medium text-slate-900">{user.email}</p>
              </div>
            </div>

            {access?.shopName && (
              <div className="flex items-center gap-3">
                <Store className="h-4 w-4 text-slate-400" />
                <div>
                  <p className="text-xs text-slate-500">Commerce</p>
                  <p className="text-sm font-medium text-slate-900">{access.shopName}</p>
                </div>
              </div>
            )}

            <div className="flex items-center gap-3">
              <Shield className="h-4 w-4 text-slate-400" />
              <div>
                <p className="text-xs text-slate-500">Identifiant du compte</p>
                <p className="font-mono text-xs text-slate-600">{user.uid}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Période de test */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-blue-600" />
            Version de test
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="rounded-lg border border-blue-100 bg-blue-50 p-4">
            <p className="font-semibold text-blue-900">
              Zarsa POS est actuellement en phase de test.
            </p>
            <p className="mt-2 text-sm leading-relaxed text-blue-800">
              Nous mettons le logiciel à disposition des commerçants afin
              qu'ils puissent découvrir ses fonctionnalités et nous aider
              à l'améliorer.
            </p>
          </div>

          <div className="flex items-start gap-3">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-slate-500" />
            <p className="text-sm leading-relaxed text-slate-600">
              À l'issue de cette phase de test, Zarsa POS évoluera vers une
              offre commerciale avec des formules d'abonnement payantes.
              Les tarifs et les modalités seront communiqués à l'avance.
            </p>
          </div>

          <p className="text-xs text-slate-500">
            Merci de participer au développement de Zarsa POS et de contribuer
            à son amélioration.
          </p>
        </CardContent>
      </Card>

      {/* À propos */}
      <Card>
        <CardHeader>
          <CardTitle>À propos de Zarsa POS</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-slate-600">
          <p>
            <strong className="text-slate-900">Zarsa POS</strong> est un
            logiciel de gestion commerciale et de caisse conçu pour
            accompagner les commerçants dans leur activité quotidienne.
          </p>
          <p>
            Il permet notamment de gérer les ventes, les produits, les stocks
            et les recettes, même hors connexion Internet.
          </p>
          <p className="pt-2 text-xs text-slate-500">
            Pour toute question ou suggestion, contactez nous :
            <a
              href="mailto:contact.zarsapos@gmail.com"
              className="ml-1 font-medium text-blue-600 hover:underline"
            >
              contact.zarsapos@gmail.com
            </a>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
