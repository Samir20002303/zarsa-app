import { useEffect, useState } from 'react'
import { Menu, LogOut, WifiOff } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { useAuth } from '@/shared/contexts/AuthContext'

interface HeaderProps {
  onMenuClick: () => void
}

export function Header({ onMenuClick }: HeaderProps) {
  const { user, signOut } = useAuth()
  const [isOnline, setIsOnline] = useState(navigator.onLine)

  useEffect(() => {
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  async function handleSignOut() {
    if (!isOnline) {
      alert(
        'Déconnexion impossible hors ligne.\n\n' +
        'Vous ne pourrez pas vous reconnecter sans Internet.\n' +
        'Reconnectez-vous au réseau avant de vous déconnecter.'
      )
      return
    }

    const confirmed = confirm(
      'Voulez-vous vraiment vous déconnecter ?\n\n' +
      '⚠️ Vous devrez être connecté à Internet pour vous reconnecter.'
    )
    if (confirmed) {
      await signOut()
    }
  }

  return (
    <header className="sticky top-0 z-50 flex h-14 items-center gap-2 border-b border-slate-200 bg-white px-3 sm:gap-4 sm:px-4 lg:h-16 lg:px-6">      
      {/* ✅ Bouton hamburger visible sur TOUS les écrans (mobile + desktop) */}
      <Button
        variant="outline"
        size="icon"
        className="shrink-0"
        onClick={onMenuClick}
        title="Ouvrir / fermer le menu"
      >
        <Menu className="h-5 w-5" />
      </Button>

      <div className="min-w-0 flex-1">
        <h2 className="truncate text-base font-semibold text-slate-900 lg:text-lg">
          POS Gestion
        </h2>
      </div>

      {!isOnline && (
        <div className="flex shrink-0 items-center gap-1 rounded-full bg-orange-100 px-2 py-1 text-xs text-orange-700">
          <WifiOff className="h-3 w-3" />
          <span className="hidden sm:inline">Hors ligne</span>
        </div>
      )}

      {user && (
        <div className="hidden shrink-0 text-xs text-slate-500 sm:block">
          {user.email}
        </div>
      )}

      <Button
        variant="outline"
        size="icon"
        onClick={handleSignOut}
        disabled={!isOnline}
        title={isOnline ? 'Se déconnecter' : 'Déconnexion impossible hors ligne'}
      >
        <LogOut className="h-4 w-4" />
      </Button>
    </header>
  )
}