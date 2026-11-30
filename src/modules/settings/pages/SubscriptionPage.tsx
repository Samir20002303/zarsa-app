import { useEffect, useState } from 'react'
import { CheckCircle2, AlertCircle, Mail, Store, Shield } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card'
import { useAuth } from '@/shared/contexts/AuthContext'
import { checkUserAccess, type UserAccessInfo } from '@/core/services/subscriptionService'

export function SubscriptionPage() {
  const { user } = useAuth()
  const [access, setAccess] = useState<UserAccessInfo | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      // Pas de setState synchrone : on gère le cas "pas d'utilisateur" dans le rendu
      return
    }

    checkUserAccess(user.uid)
      .then(setAccess)
      .finally(() => setIsLoading(false))
  }, [user])

  // ✅ Si pas d'utilisateur, on affiche un message directement (pas de setState)
  if (!user) {
    return <div className="p-6 text-slate-500">Utilisateur non connecté.</div>
  }

  // Chargement de la vérification d'accès
  if (isLoading) {
    return <div className="p-6 text-slate-500">Chargement...</div>
  }

  const isActive = access?.active ?? false

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Mon compte</h1>
        <p className="mt-2 text-slate-600">
          Informations sur votre compte et votre accès au logiciel.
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
                ? "Votre compte est actif. Vous pouvez utiliser toutes les fonctionnalités du logiciel."
                : "Votre compte a été désactivé. Contactez l'administrateur pour le réactiver."}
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

      {/* Informations */}
      <Card>
        <CardHeader>
          <CardTitle>À propos</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-slate-600">
          <p>
            <strong className="text-slate-900">Zarsa POS</strong> — Logiciel de gestion commerciale et de caisse.
          </p>
          <p>
            Application gratuite pour les commerçants. Fonctionne hors ligne.
          </p>
          <p className="text-xs text-slate-500">
            Pour toute question, contactez l'administrateur.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}