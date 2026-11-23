import { Button } from '@/shared/components/ui/button'

function App() {
  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full space-y-4">
        <h1 className="text-3xl font-bold text-blue-600 text-center">POS - Gestion Commerciale</h1>
        <p className="text-slate-600 text-center">Base du projet prête ✅</p>

        <div className="flex flex-col gap-2 pt-4">
          <Button>Bouton par défaut</Button>
          <Button variant="secondary">Bouton secondaire</Button>
          <Button variant="outline">Bouton outline</Button>
          <Button variant="destructive">Bouton destructif</Button>
        </div>

        <p className="text-sm text-slate-400 text-center pt-4">Jour 1 — Initialisation</p>
      </div>
    </div>
  )
}

export default App
