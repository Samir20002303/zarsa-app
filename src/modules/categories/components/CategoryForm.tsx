import { useState } from 'react'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { FormField } from '@/shared/components/FormField'
import type { Category } from '@/shared/types'

interface CategoryFormProps {
  initialData?: Category
  onSubmit: (data: { name: string; description?: string; color?: string }) => Promise<void>
  onCancel: () => void
}

export function CategoryForm({ initialData, onSubmit, onCancel }: CategoryFormProps) {
  const [name, setName] = useState(initialData?.name ?? '')
  const [description, setDescription] = useState(initialData?.description ?? '')
  const [color, setColor] = useState(initialData?.color ?? '#3b82f6')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    if (!name.trim()) {
      setError('Le nom de la catégorie est obligatoire.')
      return
    }

    setSaving(true)
    try {
      await onSubmit({
        name: name.trim(),
        description: description.trim() || undefined,
        color,
      })
    } catch (err) {
      setError('Erreur : ' + (err as Error).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border border-slate-200 bg-white p-6">
      <h2 className="text-lg font-semibold text-slate-900">
        {initialData ? 'Modifier la catégorie' : 'Nouvelle catégorie'}
      </h2>

      <FormField label="Nom" required error={error}>
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ex: Boissons"
          autoFocus
        />
      </FormField>

      <FormField label="Description">
        <Input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Optionnel"
        />
      </FormField>

      <FormField label="Couleur">
        <input
          type="color"
          value={color}
          onChange={(e) => setColor(e.target.value)}
          className="h-10 w-20 cursor-pointer rounded-md border border-slate-300"
        />
      </FormField>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>
          Annuler
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? 'Enregistrement...' : initialData ? 'Mettre à jour' : 'Créer'}
        </Button>
      </div>
    </form>
  )
}