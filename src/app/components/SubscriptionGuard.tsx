import { useEffect, useState } from 'react'
import { checkUserAccess, type UserAccessInfo } from '@/core/services/subscriptionService'
import { useAuth } from '@/shared/contexts/AuthContext'

interface SubscriptionGuardProps {
  children: React.ReactNode
}

export function SubscriptionGuard({ children }: SubscriptionGuardProps) {
  const { user } = useAuth()
  const [access, setAccess] = useState<UserAccessInfo | null>(null)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    if (!user) {
      // Pas de setState synchrone ici : on gère le cas "pas d'utilisateur" dans le rendu
      return
    }

    checkUserAccess(user.uid)
      .then((info) => {
        setAccess(info)
        setChecking(false)
      })
      .catch((err) => {
        console.error(err)
        setChecking(false)
      })
  }, [user])

  // ✅ Si pas d'utilisateur, on laisse passer : AuthGuard gérera la redirection vers /login
  if (!user) {
    return <>{children}</>
  }

  // Chargement de la vérification d'accès
  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <p className="text-slate-500">Vérification de l'accès...</p>
      </div>
    )
  }

  // Compte désactivé
  if (access && !access.active) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
        <div className="max-w-md rounded-lg bg-white p-8 text-center shadow-lg">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-100">
            <svg
              className="h-7 w-7 text-red-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
          <h1 className="mt-4 text-2xl font-bold text-slate-900">Compte désactivé</h1>
          <p className="mt-2 text-slate-600">
            Votre compte a été désactivé. Contactez l'administrateur pour le réactiver.
          </p>
          {access.email && (
            <p className="mt-4 text-sm text-slate-500">Compte : {access.email}</p>
          )}
        </div>
      </div>
    )
  }

  return <>{children}</>
}