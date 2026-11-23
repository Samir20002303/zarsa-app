import { useState } from 'react'
import { useSettings } from '@/shared/hooks/useSettings'
import { Button } from '@/shared/components/ui/button'
import type { Currency } from '@/shared/types'

const CURRENCIES: { value: Currency; label: string }[] = [
  { value: 'XOF', label: 'FCFA (XOF)' },
  { value: 'XAF', label: 'FCFA (XAF)' },
  { value: 'EUR', label: 'Euro (€)' },
  { value: 'USD', label: 'Dollar ($)' },
  { value: 'MAD', label: 'Dirham (MAD)' },
  { value: 'DZD', label: 'Dinar (DZD)' },
  { value: 'TND', label: 'Dinar (TND)' },
]

interface FormData {
  shopName: string
  shopAddress: string
  shopPhone: string
  shopEmail: string
  currency: Currency
}

function buildInitialForm(settings: ReturnType<typeof useSettings>['settings']): FormData {
  return {
    shopName: settings?.shopName ?? '',
    shopAddress: settings?.shopAddress ?? '',
    shopPhone: settings?.shopPhone ?? '',
    shopEmail: settings?.shopEmail ?? '',
    currency: settings?.currency ?? 'XOF',
  }
}

export function SettingsPage() {
  const { settings, isLoading, save } = useSettings()
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (isLoading) {
    return <div className="p-6 text-slate-500">Chargement...</div>
  }

  return (
    <SettingsForm
      key={settings?.id ?? 'new'}
      initialData={buildInitialForm(settings)}
      isNew={!settings}
      onSave={save}
      saved={saved}
      setSaved={setSaved}
      error={error}
      setError={setError}
    />
  )
}

interface SettingsFormProps {
  initialData: FormData
  isNew: boolean
  onSave: ReturnType<typeof useSettings>['save']
  saved: boolean
  setSaved: (v: boolean) => void
  error: string | null
  setError: (v: string | null) => void
}

function SettingsForm({
  initialData,
  isNew,
  onSave,
  saved,
  setSaved,
  error,
  setError,
}: SettingsFormProps) {
  const [formData, setFormData] = useState<FormData>(initialData)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setSaved(false)

    if (!formData.shopName.trim()) {
      setError('Le nom du commerce est obligatoire.')
      return
    }

    try {
      await onSave({
        shopName: formData.shopName.trim(),
        shopAddress: formData.shopAddress.trim() || undefined,
        shopPhone: formData.shopPhone.trim() || undefined,
        shopEmail: formData.shopEmail.trim() || undefined,
        currency: formData.currency,
      })
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch (err) {
      setError('Erreur lors de la sauvegarde : ' + (err as Error).message)
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Paramètres du commerce</h1>
        <p className="mt-2 text-slate-600">
          Ces informations apparaîtront sur vos reçus et vos rapports.
        </p>
      </div>

      {isNew && (
        <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 text-blue-800">
          <p className="font-medium">Bienvenue !</p>
          <p className="mt-1 text-sm">
            Configurez votre commerce pour commencer à utiliser le POS.
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border border-slate-200 bg-white p-6">
        <div>
          <label className="block text-sm font-medium text-slate-700">
            Nom du commerce *
          </label>
          <input
            type="text"
            value={formData.shopName}
            onChange={(e) => setFormData({ ...formData, shopName: e.target.value })}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            placeholder="Ex: Épicerie du Coin"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700">Adresse</label>
          <input
            type="text"
            value={formData.shopAddress}
            onChange={(e) => setFormData({ ...formData, shopAddress: e.target.value })}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            placeholder="Ex: 12 rue du Marché, Dakar"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-slate-700">Téléphone</label>
            <input
              type="tel"
              value={formData.shopPhone}
              onChange={(e) => setFormData({ ...formData, shopPhone: e.target.value })}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              placeholder="Ex: +221 77 123 45 67"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Email</label>
            <input
              type="email"
              value={formData.shopEmail}
              onChange={(e) => setFormData({ ...formData, shopEmail: e.target.value })}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              placeholder="Ex: contact@epicerie.com"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700">Devise *</label>
          <select
            value={formData.currency}
            onChange={(e) => setFormData({ ...formData, currency: e.target.value as Currency })}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            {CURRENCIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        {error && (
          <div className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</div>
        )}

        {saved && (
          <div className="rounded-md bg-green-50 p-3 text-sm text-green-700">
            ✓ Paramètres enregistrés avec succès.
          </div>
        )}

        <div className="flex justify-end">
          <Button type="submit">{isNew ? 'Enregistrer' : 'Mettre à jour'}</Button>
        </div>
      </form>
    </div>
  )
}