import { Link } from 'react-router-dom'
import { buttonVariants } from '@/shared/components/ui/button'
import { PagePlaceholder } from '@/shared/components/PagePlaceholder'

export function DashboardPage() {
  return (
    <div className="space-y-6">
      <PagePlaceholder
        title="Tableau de bord"
        description="Vue d'ensemble de votre commerce : chiffre d'affaires, ventes, alertes de stock."
      />
      <div className="flex gap-2">
        <Link to="/cash-register" className={buttonVariants()}>
          Ouvrir la caisse
        </Link>
        <Link to="/products" className={buttonVariants({ variant: 'outline' })}>
          Voir les produits
        </Link>
      </div>
    </div>
  )
}