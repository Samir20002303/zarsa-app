import { Menu } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'

interface HeaderProps {
  onMenuClick: () => void
}

export function Header({ onMenuClick }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-slate-200 bg-white px-6">
      <Button
        variant="outline"
        size="icon"
        className="lg:hidden"
        onClick={onMenuClick}
      >
        <Menu className="h-5 w-5" />
      </Button>

      <div className="flex-1">
        <h2 className="text-lg font-semibold text-slate-900">POS Gestion</h2>
      </div>

      <div className="text-sm text-slate-500">
        Hors ligne
      </div>
    </header>
  )
}