import { useState } from 'react'
import { useSettings } from '@/shared/hooks/useSettings'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { FormField } from '@/shared/components/FormField'
import type { Currency } from '@/shared/types'

const CURRENCIES: { value: Currency; label: string }[] = [
  { value: 'EUR', label: 'Euro (€)' },
  { value: 'FC', label: 'Franc Comorien (FC)' },
]

interface FormData {
  shopName: string
  shopAddress: string
  shopPhone: string
  shopEmail: string
  currency: Currency
  pinCode: string
  pinConfirm: string
}

function buildInitialForm(settings: ReturnType<typeof useSettings>['settings']): FormData {
  return {
    shopName: settings?.shopName ?? '',
    shopAddress: settings?.shopAddress ?? '',
    shopPhone: settings?.shopPhone ?? '',
    shopEmail: settings?.shopEmail ?? '',
    currency: settings?.currency ?? 'FC',
    pinCode: '',
    pinConfirm: '',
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
      hasPin={!!settings?.pinCode}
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
  hasPin: boolean
  onSave: ReturnType<typeof useSettings>['save']
  saved: boolean
  setSaved: (v: boolean) => void
  error: string | null
  setError: (v: string | null) => void
}

function SettingsForm({
  initialData,
  isNew,
  hasPin,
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

    // Validation du PIN (uniquement si un nouveau PIN est saisi)
    let pinToSave: string | undefined = undefined
    if (formData.pinCode || formData.pinConfirm) {
      if (formData.pinCode.length < 4) {
        setError('Le code PIN doit contenir au moins 4 chiffres.')
        return
      }
      if (formData.pinCode !== formData.pinConfirm) {
        setError('Les deux codes PIN ne correspondent pas.')
        return
      }
      if (!/^\d+$/.test(formData.pinCode)) {
        setError('Le code PIN doit contenir uniquement des chiffres.')
        return
      }
      pinToSave = formData.pinCode
    }

    try {
      await onSave({
        shopName: formData.shopName.trim(),
        shopAddress: formData.shopAddress.trim() || undefined,
        shopPhone: formData.shopPhone.trim() || undefined,
        shopEmail: formData.shopEmail.trim() || undefined,
        currency: formData.currency,
        // Si pinToSave est undefined, le PIN existant n'est pas modifié
        ...(pinToSave !== undefined ? { pinCode: pinToSave } : {}),
      })
      setSaved(true)
      setFormData({ ...formData, pinCode: '', pinConfirm: '' })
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
        <FormField label="Nom du commerce" required error={error}>
          <Input
            value={formData.shopName}
            onChange={(e) => setFormData({ ...formData, shopName: e.target.value })}
            placeholder="Ex: Épicerie du Coin"
          />
        </FormField>

        <FormField label="Adresse">
          <Input
            value={formData.shopAddress}
            onChange={(e) => setFormData({ ...formData, shopAddress: e.target.value })}
            placeholder="Ex: 12 rue du Marché, Moroni"
          />
        </FormField>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label="Téléphone">
            <Input
              type="tel"
              value={formData.shopPhone}
              onChange={(e) => setFormData({ ...formData, shopPhone: e.target.value })}
              placeholder="Ex: +269 123 45 67"
            />
          </FormField>
          <FormField label="Email">
            <Input
              type="email"
              value={formData.shopEmail}
              onChange={(e) => setFormData({ ...formData, shopEmail: e.target.value })}
              placeholder="Ex: contact@epicerie.com"
            />
          </FormField>
        </div>

        <FormField label="Devise" required>
          <select
            value={formData.currency}
            onChange={(e) => setFormData({ ...formData, currency: e.target.value as Currency })}
            className="w-full rounded-md border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            {CURRENCIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </FormField>

        {/* Section PIN */}
        <div className="border-t border-slate-200 pt-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">Code PIN de sécurité</h3>
            {hasPin ? (
              <span className="text-xs font-medium text-green-700">✓ PIN configuré</span>
            ) : (
              <span className="text-xs text-slate-500">Aucun PIN configuré</span>
            )}
          </div>
          <p className="mb-3 text-xs text-slate-500">
            Le PIN protège l'accès aux actions sensibles (suppression, clôture de caisse).
            Laissez vide pour ne pas modifier le PIN existant.
          </p>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Nouveau PIN" hint="4 à 6 chiffres">
              <Input
                type="password"
                inputMode="numeric"
                maxLength={6}
                value={formData.pinCode}
                onChange={(e) =>
                  setFormData({ ...formData, pinCode: e.target.value.replace(/\D/g, '') })
                }
                placeholder="••••"
              />
            </FormField>
            <FormField label="Confirmer le PIN">
              <Input
                type="password"
                inputMode="numeric"
                maxLength={6}
                value={formData.pinConfirm}
                onChange={(e) =>
                  setFormData({ ...formData, pinConfirm: e.target.value.replace(/\D/g, '') })
                }
                placeholder="••••"
              />
            </FormField>
          </div>
        </div>

        {saved && (
          <div className="rounded-md bg-green-50 p-3 text-sm text-green-700">
            ✓ Paramètres enregistrés avec succès.
          </div>
        )}

        <div className="flex justify-end">
          <Button type="submit">
            {isNew ? 'Enregistrer' : 'Mettre à jour'}
          </Button>
        </div>
      </form>
    </div>
  )
}