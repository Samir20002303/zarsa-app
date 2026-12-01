import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LogIn, UserPlus, Store } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { FormField } from '@/shared/components/FormField'
import { useAuth } from '@/shared/contexts/AuthContext'

export function LoginPage() {
  const navigate = useNavigate()
  const { signIn, signUp } = useAuth()

  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    if (!email.trim()) {
      setError("L'email est obligatoire.")
      return
    }
    if (password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères.')
      return
    }

    if (mode === 'signup' && password !== confirmPassword) {
      setError('Les deux mots de passe ne correspondent pas.')
      return
    }

    setLoading(true)
    try {
      if (mode === 'login') {
        await signIn(email.trim(), password)
      } else {
        await signUp(email.trim(), password)
      }
      navigate('/')
    } catch (err) {
        const code = (err as { code?: string }).code
        
        if (code === 'auth/network-request-failed') {
          setError(
            'Pas de connexion Internet. Vérifiez votre Wi-Fi ou vos données mobiles, puis réessayez.'
          )
        } else if (code === 'auth/invalid-credential' || code === 'auth/wrong-password') {
          setError('Email ou mot de passe incorrect.')
        } else if (code === 'auth/email-already-in-use') {
          setError('Un compte existe déjà avec cet email.')
        } else if (code === 'auth/invalid-email') {
          setError('Adresse email invalide.')
        } else if (code === 'auth/weak-password') {
          setError('Mot de passe trop faible (6 caractères minimum).')
        } else if (code === 'auth/too-many-requests') {
          setError('Trop de tentatives. Attendez quelques minutes avant de réessayer.')
        } else {
          setError('Erreur : ' + (err as Error).message)
        }
      }
     finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <div className="w-full max-w-md space-y-6 rounded-lg bg-white p-6 shadow-lg sm:p-8">
        {/* En-tête */}
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
            <Store className="h-6 w-6 text-blue-600" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-slate-900">
            Zarsa POS
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {mode === 'login' ? 'Connectez-vous à votre commerce' : 'Créez votre compte'}
          </p>
        </div>

        {/* Formulaire */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField label="Email" required>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="vous@exemple.com"
              autoFocus
              autoComplete="email"
            />
          </FormField>

          <FormField label="Mot de passe" required hint="6 caractères minimum">
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            />
          </FormField>

          {mode === 'signup' && (
            <FormField label="Confirmer le mot de passe" required>
              <Input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••"
                autoComplete="new-password"
              />
            </FormField>
          )}

          {error && (
            <div className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</div>
          )}

          <Button type="submit" className="w-full" disabled={loading}>
            {mode === 'login' ? (
              <>
                <LogIn className="mr-2 h-4 w-4" />
                {loading ? 'Connexion...' : 'Se connecter'}
              </>
            ) : (
              <>
                <UserPlus className="mr-2 h-4 w-4" />
                {loading ? 'Création...' : 'Créer un compte'}
              </>
            )}
          </Button>
        </form>

        {/* Toggle mode */}
        <div className="text-center text-sm">
          {mode === 'login' ? (
            <p className="text-slate-600">
              Pas encore de compte ?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('signup')
                  setError(null)
                }}
                className="font-medium text-blue-600 hover:underline"
              >
                Créer un compte
              </button>
            </p>
          ) : (
            <p className="text-slate-600">
              Déjà un compte ?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('login')
                  setError(null)
                }}
                className="font-medium text-blue-600 hover:underline"
              >
                Se connecter
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  )
}