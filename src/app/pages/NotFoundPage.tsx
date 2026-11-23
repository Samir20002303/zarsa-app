import { Link } from 'react-router-dom'
import { buttonVariants } from '@/shared/components/ui/button'

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <div className="max-w-md text-center">
        <h1 className="text-6xl font-bold text-slate-900">404</h1>
        <p className="mt-4 text-xl text-slate-600">Page introuvable</p>
        <p className="mt-2 text-slate-500">
          La page que vous cherchez n'existe pas ou a été déplacée.
        </p>
        <Link to="/" className={buttonVariants({ className: 'mt-6' })}>
          Retour au tableau de bord
        </Link>
      </div>
    </div>
  )
}