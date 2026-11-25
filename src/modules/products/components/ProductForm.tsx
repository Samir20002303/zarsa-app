import { useState, useRef } from 'react'
import { Image as ImageIcon, X } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { Textarea } from '@/shared/components/ui/textarea'
import { FormField } from '@/shared/components/FormField'
import { compressImageToBase64 } from '@/shared/lib/ImageUtils'
import type { Product, Category } from '@/shared/types'

interface ProductFormProps {
  initialData?: Product
  categories: Category[]
  onSubmit: (data: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>
  onCancel: () => void
}

export function ProductForm({ initialData, categories, onSubmit, onCancel }: ProductFormProps) {
  const [form, setForm] = useState({
    name: initialData?.name ?? '',
    sku: initialData?.sku ?? '',
    barcode: initialData?.barcode ?? '',
    categoryId: initialData?.categoryId ?? '',
    description: initialData?.description ?? '',
    purchasePrice: initialData?.purchasePrice ?? 0,
    sellingPrice: initialData?.sellingPrice ?? 0,
    stockQuantity: initialData?.stockQuantity ?? 0,
    alertThreshold: initialData?.alertThreshold ?? 5,
    unit: initialData?.unit ?? 'piece',
    isActive: initialData?.isActive ?? true,
    imageBase64: initialData?.imageBase64 ?? '',
  })
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [compressing, setCompressing] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  async function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setError('Le fichier doit être une image.')
      return
    }

    setCompressing(true)
    setError(null)
    try {
      const base64 = await compressImageToBase64(file, 500, 0.75)
      setForm({ ...form, imageBase64: base64 })
    } catch (err) {
      setError("Erreur lors du traitement de l'image : " + (err as Error).message)
    } finally {
      setCompressing(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  function removeImage() {
    setForm({ ...form, imageBase64: '' })
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    if (!form.name.trim()) {
      setError('Le nom du produit est obligatoire.')
      return
    }
    if (form.sellingPrice < 0) {
      setError('Le prix de vente ne peut pas être négatif.')
      return
    }

    setSaving(true)
    try {
      await onSubmit({
        name: form.name.trim(),
        sku: form.sku.trim() || undefined,
        barcode: form.barcode.trim() || undefined,
        categoryId: form.categoryId || undefined,
        description: form.description.trim() || undefined,
        purchasePrice: Math.round(form.purchasePrice),
        sellingPrice: Math.round(form.sellingPrice),
        stockQuantity: Math.round(form.stockQuantity),
        alertThreshold: Math.round(form.alertThreshold),
        unit: form.unit.trim() || 'piece',
        isActive: form.isActive,
        imageBase64: form.imageBase64 || undefined,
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
        {initialData ? 'Modifier le produit' : 'Nouveau produit'}
      </h2>

      <FormField label="Image" hint="L'image sera compressée automatiquement.">
        <div className="flex items-center gap-4">
          {form.imageBase64 ? (
            <div className="relative">
              <img
                src={form.imageBase64}
                alt="Aperçu"
                className="h-24 w-24 rounded-lg border border-slate-300 object-cover"
              />
              <button
                type="button"
                onClick={removeImage}
                className="absolute -right-2 -top-2 rounded-full bg-red-500 p-1 text-white hover:bg-red-600"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ) : (
            <div className="flex h-24 w-24 items-center justify-center rounded-lg border-2 border-dashed border-slate-300 bg-slate-50">
              <ImageIcon className="h-8 w-8 text-slate-400" />
            </div>
          )}
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="hidden"
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              disabled={compressing}
            >
              {compressing ? 'Traitement...' : form.imageBase64 ? 'Changer' : 'Choisir une image'}
            </Button>
          </div>
        </div>
      </FormField>

      <FormField label="Nom" required error={error}>
        <Input
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="Ex: Coca-Cola 33cl"
          autoFocus
        />
      </FormField>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="Référence (SKU)">
          <Input
            value={form.sku}
            onChange={(e) => setForm({ ...form, sku: e.target.value })}
            placeholder="Ex: BOIS-COCA-33"
          />
        </FormField>
        <FormField label="Code-barres">
          <Input
            value={form.barcode}
            onChange={(e) => setForm({ ...form, barcode: e.target.value })}
            placeholder="Ex: 5449000000996"
          />
        </FormField>
      </div>

      <FormField label="Catégorie">
        <select
          value={form.categoryId}
          onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
          className="w-full rounded-md border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
          <option value="">Sans catégorie</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </FormField>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="Prix d'achat (FC)" required>
          <Input
            type="number"
            min="0"
            step="1"
            value={form.purchasePrice}
            onChange={(e) => setForm({ ...form, purchasePrice: Number(e.target.value) })}
          />
        </FormField>
        <FormField label="Prix de vente (FC)" required>
          <Input
            type="number"
            min="0"
            step="1"
            value={form.sellingPrice}
            onChange={(e) => setForm({ ...form, sellingPrice: Number(e.target.value) })}
          />
        </FormField>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <FormField label="Stock initial">
          <Input
            type="number"
            min="0"
            step="1"
            value={form.stockQuantity}
            onChange={(e) => setForm({ ...form, stockQuantity: Number(e.target.value) })}
          />
        </FormField>
        <FormField label="Seuil d'alerte">
          <Input
            type="number"
            min="0"
            step="1"
            value={form.alertThreshold}
            onChange={(e) => setForm({ ...form, alertThreshold: Number(e.target.value) })}
          />
        </FormField>
        <FormField label="Unité">
          <select
            value={form.unit}
            onChange={(e) => setForm({ ...form, unit: e.target.value })}
            className="w-full rounded-md border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="piece">Pièce</option>
            <option value="kg">Kilogramme</option>
            <option value="g">Gramme</option>
            <option value="l">Litre</option>
            <option value="ml">Millilitre</option>
            <option value="pack">Paquet</option>
            <option value="box">Boîte</option>
          </select>
        </FormField>
      </div>

      <FormField label="Description">
        <Textarea
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          rows={2}
          placeholder="Optionnel"
        />
      </FormField>

      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="isActive"
          checked={form.isActive}
          onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
          className="h-4 w-4 rounded border-slate-300"
        />
        <label htmlFor="isActive" className="text-sm text-slate-700">
          Produit actif (visible dans la caisse)
        </label>
      </div>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>
          Annuler
        </Button>
        <Button type="submit" disabled={saving || compressing}>
          {saving ? 'Enregistrement...' : initialData ? 'Mettre à jour' : 'Créer'}
        </Button>
      </div>
    </form>
  )
}