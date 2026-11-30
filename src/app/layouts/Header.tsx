import { Menu, LogOut } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { useAuth } from '@/shared/contexts/AuthContext'

interface HeaderProps {
  onMenuClick: () => void
}

export function Header({ onMenuClick }: HeaderProps) {
  const { user, signOut } = useAuth()

  async function handleSignOut() {
    if (confirm('Voulez-vous vraiment vous déconnecter ?')) {
      await signOut()
    }
  }

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-slate-200 bg-white px-3 sm:gap-4 sm:px-4 lg:h-16 lg:px-6">
      <Button
        variant="outline"
        size="icon"
        className="shrink-0 lg:hidden"
        onClick={onMenuClick}
      >
        <Menu className="h-5 w-5" />
      </Button>

      <div className="min-w-0 flex-1">
        <h2 className="truncate text-base font-semibold text-slate-900 lg:text-lg">
          POS Gestion
        </h2>
      </div>

      {user && (
        <div className="hidden shrink-0 text-xs text-slate-500 sm:block">
          {user.email}
        </div>
      )}

      <Button
        variant="outline"
        size="icon"
        onClick={handleSignOut}
        title="Se déconnecter"
      >
        <LogOut className="h-4 w-4" />
      </Button>
    </header>
  )
}