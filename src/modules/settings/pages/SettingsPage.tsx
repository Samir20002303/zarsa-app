import { useState, useRef } from 'react'
import { Download, Upload, Shield, ShieldOff, Key, AlertTriangle } from 'lucide-react'
import { useSettings } from '@/shared/hooks/useSettings'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { FormField } from '@/shared/components/FormField'
import {
  downloadBackup,
  downloadEncryptedBackup,
  decryptBackup,
  validateBackup,
  importDatabase,
} from '@/core/database/backup'
import { generateRecoveryCode, hashPin } from '@/core/security/pin'
import type { Currency } from '@/shared/types'
import { listBackupsFromDrive, restoreBackupFromDrive, uploadBackupToDrive } from '@/core/services/googleDriveBackup'
import { useAuth } from '@/shared/contexts/AuthContext'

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

function buildInitialForm(
  settings: ReturnType<typeof useSettings>['settings']
): FormData {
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

function daysSince(isoDate?: string): number | null {
  if (!isoDate) return null
  const diff = Date.now() - new Date(isoDate).getTime()
  return Math.floor(diff / (1000 * 60 * 60 * 24))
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
      settings={settings}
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
  settings: ReturnType<typeof useSettings>['settings']
  initialData: FormData
  isNew: boolean
  onSave: ReturnType<typeof useSettings>['save']
  saved: boolean
  setSaved: (v: boolean) => void
  error: string | null
  setError: (v: string | null) => void
}

function SettingsForm({
  settings,
  initialData,
  isNew,
  onSave,
  saved,
  setSaved,
  error,
  setError,
}: SettingsFormProps) {
  const [formData, setFormData] = useState<FormData>(initialData)
  const [pinEnabled, setPinEnabled] = useState(settings?.pinEnabled ?? !!settings?.pinCode)
  const [recoveryCode, setRecoveryCode] = useState<string | null>(null)
  const [backupStatus, setBackupStatus] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const hasPin = !!settings?.pinCode
  const lastBackupDays = daysSince(settings?.lastBackupAt)
  const needsBackup = lastBackupDays !== null && lastBackupDays >= 7
  const { signInWithGoogle } = useAuth()
  // ===== Sauvegarde =====
  async function handleBackup() {
    try {
      setBackupStatus('Sauvegarde en cours...')
      await downloadBackup()
      // Mettre à jour lastBackupAt
      if (settings) {
        await onSave({ ...settings, lastBackupAt: new Date().toISOString() } as never)
      }
      setBackupStatus('✓ Sauvegarde téléchargée.')
      setTimeout(() => setBackupStatus(null), 3000)
    } catch (err) {
      setBackupStatus('Erreur : ' + (err as Error).message)
    }
  }

  async function handleEncryptedBackup() {
    try {
      setBackupStatus('Sauvegarde chiffrée en cours...')
      await downloadEncryptedBackup()
      if (settings) {
        await onSave({ ...settings, lastBackupAt: new Date().toISOString() } as never)
      }
      setBackupStatus('✓ Sauvegarde chiffrée téléchargée.')
      setTimeout(() => setBackupStatus(null), 3000)
    } catch (err) {
      setBackupStatus('Erreur : ' + (err as Error).message)
    }
  }

  async function handleRestore(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    if (
      !confirm(
        '⚠️ Cette action écrasera TOUTES vos données actuelles.\n\nVoulez-vous vraiment continuer ?'
      )
    ) {
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }

    try {
      setBackupStatus('Restauration en cours...')
      const text = await file.text()
      const isEncrypted = file.name.endsWith('.enc')
      const data = isEncrypted ? decryptBackup(text) : JSON.parse(text)
      if (!validateBackup(data)) throw new Error('Fichier invalide.')
      await importDatabase(data)
      setBackupStatus('✓ Données restaurées. Rechargez la page.')
      setTimeout(() => window.location.reload(), 1500)
    } catch (err) {
      setBackupStatus('Erreur : ' + (err as Error).message)
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  // ===== Submit formulaire =====
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setSaved(false)

    if (!formData.shopName.trim()) {
      setError('Le nom du commerce est obligatoire.')
      return
    }

    // PIN : validation uniquement si un nouveau PIN est saisi
    let pinCode: string | undefined = undefined
    let recoveryHash: string | undefined = undefined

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
      pinCode = formData.pinCode

      // Générer un code de récupération UNIQUEMENT à la première création
      if (!hasPin) {
        const code = generateRecoveryCode()
        setRecoveryCode(code)
        recoveryHash = await hashPin(code)
      }
    }

    try {
      await onSave({
        shopName: formData.shopName.trim(),
        shopAddress: formData.shopAddress.trim() || undefined,
        shopPhone: formData.shopPhone.trim() || undefined,
        shopEmail: formData.shopEmail.trim() || undefined,
        currency: formData.currency,
        pinEnabled,
        ...(pinCode !== undefined ? { pinCode } : {}),
        ...(recoveryHash !== undefined ? { pinRecoveryCodeHash: recoveryHash } : {}),
      })
      setSaved(true)
      setFormData({ ...formData, pinCode: '', pinConfirm: '' })
      setTimeout(() => setSaved(false), 3000)
    } catch (err) {
      setError('Erreur : ' + (err as Error).message)
    }
  }

  // function signInWithGoogle() {
  //   throw new Error('Function not implemented.')
  // }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
          Paramètres du commerce
        </h1>
        <p className="mt-2 text-slate-600">
          Ces informations apparaîtront sur vos reçus et vos rapports.
        </p>
      </div>

      {/* Bandeau d'alerte sauvegarde */}
      {needsBackup && (
        <div className="flex items-start gap-3 rounded-lg border border-orange-200 bg-orange-50 p-4">
          <AlertTriangle className="h-5 w-5 shrink-0 text-orange-600" />
          <div className="flex-1">
            <p className="font-medium text-orange-800">
              Sauvegarde recommandée
            </p>
            <p className="text-sm text-orange-700">
              Votre dernière sauvegarde date de {lastBackupDays} jours. Sauvegardez régulièrement pour éviter toute perte.
            </p>
            <Button
              type="button"
              size="sm"
              className="mt-2"
              onClick={handleBackup}
            >
              <Download className="mr-2 h-4 w-4" />
              Sauvegarder maintenant
            </Button>
          </div>
        </div>
      )}

      {isNew && (
        <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 text-blue-800">
          <p className="font-medium">Bienvenue !</p>
          <p className="mt-1 text-sm">Configurez votre commerce pour commencer.</p>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-lg border border-slate-200 bg-white p-6"
      >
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
            onChange={(e) =>
              setFormData({ ...formData, currency: e.target.value as Currency })
            }
            className="w-full rounded-md border border-slate-300 px-3 py-2"
          >
            {CURRENCIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </FormField>

        {/* ===== SECTION PIN ===== */}
        <div className="border-t border-slate-200 pt-4">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              {pinEnabled ? (
                <Shield className="h-5 w-5 text-green-600" />
              ) : (
                <ShieldOff className="h-5 w-5 text-slate-400" />
              )}
              <h3 className="text-sm font-semibold text-slate-900">
                Code PIN de sécurité
              </h3>
            </div>
            {hasPin && (
              <span className="text-xs font-medium text-green-700">
                ✓ PIN configuré
              </span>
            )}
          </div>

          {/* Toggle ON/OFF PIN */}
          {hasPin && (
            <label className="mb-3 flex cursor-pointer items-center justify-between rounded-md border border-slate-200 p-3">
              <div>
                <p className="text-sm font-medium text-slate-900">
                  Activer le PIN
                </p>
                <p className="text-xs text-slate-500">
                  Protège les pages sensibles (suppression, clôture, etc.)
                </p>
              </div>
              <input
                type="checkbox"
                checked={pinEnabled}
                onChange={(e) => setPinEnabled(e.target.checked)}
                className="h-5 w-5 cursor-pointer rounded border-slate-300"
              />
            </label>
          )}

          <p className="mb-3 text-xs text-slate-500">
            {hasPin
              ? 'Laissez vide pour ne pas modifier le PIN existant.'
              : 'Définissez un PIN à 4-6 chiffres pour protéger les pages sensibles.'}
          </p>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label={hasPin ? 'Nouveau PIN' : 'PIN'} hint="4 à 6 chiffres">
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

          {/* Code de récupération (affiché une seule fois) */}
          {recoveryCode && (
            <div className="mt-3 rounded-md border-2 border-yellow-400 bg-yellow-50 p-4">
              <div className="flex items-start gap-2">
                <Key className="h-5 w-5 shrink-0 text-yellow-700" />
                <div>
                  <p className="font-semibold text-yellow-900">
                    ⚠️ Notez ce code de récupération !
                  </p>
                  <p className="mt-1 text-sm text-yellow-800">
                    Il ne sera plus jamais affiché. Il vous permettra de réinitialiser votre PIN si vous l'oubliez.
                  </p>
                  <p className="mt-2 rounded bg-white p-2 font-mono text-lg font-bold text-yellow-900 select-all">
                    {recoveryCode}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ===== SECTION SAUVEGARDE ===== */}
        <div className="border-t border-slate-200 pt-4">
          <h3 className="mb-3 text-sm font-semibold text-slate-900">
            Sauvegarde des données
          </h3>
          <p className="mb-2 text-xs text-slate-500">
            Sauvegardez régulièrement vos données. Le fichier contient tout (produits, ventes, clients, paramètres).
          </p>

          {settings?.lastBackupAt && lastBackupDays !== null && (
            <p className={`mb-3 text-sm ${needsBackup ? 'text-orange-600 font-medium' : 'text-slate-600'}`}>
              Dernière sauvegarde :{' '}
              {lastBackupDays === 0
                ? "aujourd'hui"
                : `il y a ${lastBackupDays} jour${lastBackupDays > 1 ? 's' : ''}`}
              {needsBackup && ' ⚠️'}
            </p>
          )}
          {!settings?.lastBackupAt && (
            <p className="mb-3 text-sm text-orange-600 font-medium">
              Aucune sauvegarde effectuée ⚠️
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" onClick={handleBackup}>
              <Download className="mr-2 h-4 w-4" />
              Sauvegarder
            </Button>
            <Button type="button" variant="outline" onClick={handleEncryptedBackup}>
              <Download className="mr-2 h-4 w-4" />
              Sauvegarde chiffrée
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="mr-2 h-4 w-4" />
              Restaurer
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json,application/octet-stream,.enc"
              onChange={handleRestore}
              className="hidden"
            />
            {/* Sauvegarde Google Drive */}
          <div className="mt-4 border-t border-slate-200 pt-4">
            <h3 className="text-sm font-semibold text-slate-900">Sauvegarde cloud (Google Drive)</h3>
            <p className="mt-1 text-xs text-slate-500">
              Sauvegardez automatiquement vos données dans votre Google Drive.
              Elles seront conservées même si votre téléphone tombe en panne.
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={async () => {
                  try {
                    const token = await signInWithGoogle()
                    if (!token) {
                      alert('Connexion Google annulée.')
                      return
                    }
                    await uploadBackupToDrive(token)
                    alert('Sauvegarde envoyée sur Google Drive !')
                  } catch (err) {
                    alert('Erreur : ' + (err as Error).message)
                  }
                }}
              >
                Sauvegarder sur Google Drive
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={async () => {
                  try {
                    const token = await signInWithGoogle()
                    if (!token) return

                    const backups = await listBackupsFromDrive(token)
                    if (backups.length === 0) {
                      alert('Aucune sauvegarde trouvée.')
                      return
                    }

                    const choice = prompt(
                      `Sauvegardes disponibles :\n${backups.map((b, i) => `${i + 1}. ${b.name}`).join('\n')}\n\nEntrez le numéro :`
                    )
                    const index = parseInt(choice ?? '0') - 1
                    if (index >= 0 && index < backups.length) {
                      if (!confirm('⚠️ Cette action écrasera vos données actuelles. Continuer ?')) return
                      await restoreBackupFromDrive(backups[index].id, token)
                      alert('Données restaurées ! Rechargez la page.')
                      window.location.reload()
                    }
                  } catch (err) {
                    alert('Erreur : ' + (err as Error).message)
                  }
                }}
              >
                Restaurer depuis Google Drive
              </Button>
            </div>
          </div>
          </div>

          {backupStatus && (
            <div
              className={`mt-3 rounded-md p-3 text-sm ${
                backupStatus.startsWith('✓')
                  ? 'bg-green-50 text-green-700'
                  : backupStatus.startsWith('Erreur')
                  ? 'bg-red-50 text-red-700'
                  : 'bg-blue-50 text-blue-700'
              }`}
            >
              {backupStatus}
            </div>
          )}
        </div>

        {saved && (
          <div className="rounded-md bg-green-50 p-3 text-sm text-green-700">
            ✓ Paramètres enregistrés.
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