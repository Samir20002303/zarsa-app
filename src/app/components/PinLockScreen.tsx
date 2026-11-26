import { useState } from 'react'
import { Lock } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'

interface PinLockScreenProps {
  onUnlock: (pin: string) => Promise<boolean>
}

export function PinLockScreen({ onUnlock }: PinLockScreenProps) {
  const [pin, setPin] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [checking, setChecking] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    if (pin.length < 4) {
      setError('Le code PIN doit contenir au moins 4 chiffres.')
      return
    }

    setChecking(true)
    try {
      const ok = await onUnlock(pin)
      if (!ok) {
        setError('Code PIN incorrect.')
        setPin('')
      }
    } catch {
      setError('Erreur lors de la vérification.')
    } finally {
      setChecking(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mb-6 flex flex-col items-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-slate-900 text-white">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-semibold text-slate-900">Application verrouillée</h1>
          <p className="mt-1 text-sm text-slate-500">Saisissez votre code PIN pour continuer.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            type="password"
            inputMode="numeric"
            maxLength={6}
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
            placeholder="••••"
            autoFocus
            className="text-center text-2xl tracking-widest"
          />

          {error && (
            <div className="rounded-md bg-red-50 p-2 text-center text-sm text-red-700">
              {error}
            </div>
          )}

          <Button type="submit" className="w-full" disabled={checking || pin.length < 4}>
            {checking ? 'Vérification...' : 'Déverrouiller'}
          </Button>
        </form>
      </div>
    </div>
  )
}