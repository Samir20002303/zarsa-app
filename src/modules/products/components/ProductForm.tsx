import { useState, useRef } from 'react'
import { Image as ImageIcon, X, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { Textarea } from '@/shared/components/ui/textarea'
import { FormField } from '@/shared/components/FormField'
import { compressImageToBase64 } from '@/shared/lib/ImageUtils'
import type { Product, Category, SaleUnit, SaleType } from '@/shared/types'

interface ProductFormProps {
  initialData?: Product
  categories: Category[]
  onSubmit: (data: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>
  onCancel: () => void
}

// Détecte si une unité est un poids
function isWeightUnit(unit: string): boolean {
  const weightUnits = ['kg', 'g', 'l', 'ml', 'kilogramme', 'gramme', 'litre', 'millilitre']
  return weightUnits.includes(unit.toLowerCase())
}

export function ProductForm({ initialData, categories, onSubmit, onCancel }: ProductFormProps) {
  const isEditing = initialData !== undefined

  const [form, setForm] = useState({
    name: initialData?.name ?? '',
    sku: initialData?.sku ?? '',
    barcode: initialData?.barcode ?? '',
    categoryId: initialData?.categoryId ?? '',
    description: initialData?.description ?? '',
    purchasePrice: initialData?.purchasePrice ?? 0,
    stockQuantity: initialData?.stockQuantity ?? 0,
    alertThreshold: initialData?.alertThreshold ?? 5,
    unit: initialData?.unit ?? 'piece',
    isActive: initialData?.isActive ?? true,
    imageBase64: initialData?.imageBase64 ?? '',

    lotSize: initialData?.lotSize ?? 0,
    lotPrice: initialData?.lotPrice ?? 0,
  })

  const [saleUnits, setSaleUnits] = useState<SaleUnit[]>(
    initialData?.saleUnits ?? [
      { name: 'unité', factor: 1, price: initialData?.sellingPrice ?? 0 },
    ]
  )

  const [saleType, setSaleType] = useState<SaleType>(
    initialData?.saleType ?? (isWeightUnit(initialData?.unit ?? '') ? 'weight' : 'unit')
  )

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

  function addSaleUnit() {
    setSaleUnits([...saleUnits, { name: '', factor: 2, price: 0 }])
  }

  function updateSaleUnit(index: number, field: keyof SaleUnit, value: string | number) {
    const updated = [...saleUnits]
    updated[index] = { ...updated[index], [field]: value }
    setSaleUnits(updated)
  }

  function removeSaleUnit(index: number) {
    if (index === 0) {
      setError("L'unité de base (facteur 1) ne peut pas être supprimée.")
      return
    }
    setSaleUnits(saleUnits.filter((_, i) => i !== index))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    if (!form.name.trim()) {
      setError('Le nom du produit est obligatoire.')
      return
    }

    if (saleUnits.length === 0) {
      setError('Au moins une unité de vente est requise.')
      return
    }

    const baseUnits = saleUnits.filter((u) => u.factor === 1)
    if (baseUnits.length !== 1) {
      setError("Il doit y avoir exactement une unité de base (facteur 1).")
      return
    }
    const baseUnit = baseUnits[0]
    if (baseUnit.price < 0) {
      setError('Le prix de vente ne peut pas être négatif.')
      return
    }

    for (const unit of saleUnits) {
      if (!unit.name.trim()) {
        setError('Chaque unité de vente doit avoir un nom.')
        return
      }
      if (unit.factor <= 0) {
        setError('Le facteur de conversion doit être supérieur à 0.')
        return
      }
      if (unit.price < 0) {
        setError('Le prix de vente ne peut pas être négatif.')
        return
      }
    }

    const names = saleUnits.map((u) => u.name.trim().toLowerCase())
    if (new Set(names).size !== names.length) {
      setError('Les noms des unités de vente doivent être uniques.')
      return
    }

    // ✅ Validation du prix dégressif
    if (form.lotSize > 0 && form.lotPrice <= 0) {
      setError('Le prix du lot doit être supérieur à 0.')
      return
    }
    if (form.lotPrice > 0 && form.lotSize <= 0) {
      setError('La taille du lot doit être supérieure à 0.')
      return
    }

    // ✅ Validation stock / seuil
    if (!isEditing && form.stockQuantity < 0) {
      setError('Le stock initial ne peut pas être négatif.')
      return
    }
    if (form.alertThreshold <= 0) {
      setError("Le seuil d'alerte doit être supérieur à zéro.")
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
        purchasePrice: Number(form.purchasePrice),
        sellingPrice: Math.round(baseUnit.price),
        stockQuantity: isEditing
          ? initialData!.stockQuantity
          : Number(form.stockQuantity),
        alertThreshold: Math.round(form.alertThreshold),
        unit: form.unit.trim() || 'piece',
        isActive: form.isActive,
        imageBase64: form.imageBase64 || undefined,
        saleType,
        saleUnits: saleUnits.map((u) => ({
          name: u.name.trim(),
          factor: Number(u.factor),
          price: Number(u.price),
        })),
        // ✅ Prix dégressif
        lotSize: form.lotSize > 0 ? Number(form.lotSize) : undefined,
        lotPrice: form.lotPrice > 0 ? Number(form.lotPrice) : undefined,
      })
    } catch (err) {
      setError('Erreur : ' + (err as Error).message)
    } finally {
      setSaving(false)
    }
  }
  // if (!isEditing && form.stockQuantity < 0) {
  //   setError('Le stock initial ne peut pas être négatif.')
  //   return
  // }

  // if (form.alertThreshold <= 0) {
  //   setError("Le seuil d'alerte doit être supérieur à zéro.")
  //   return
  // }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border border-slate-200 bg-white p-6">
      <h2 className="text-lg font-semibold text-slate-900">
        {isEditing ? 'Modifier le produit' : 'Nouveau produit'}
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
            step="0.01"
            value={form.purchasePrice}
            onChange={(e) => setForm({ ...form, purchasePrice: Number(e.target.value) })}
          />
        </FormField>
        <FormField
          label={isEditing ? 'Stock actuel' : 'Stock initial'}
          required
          hint={
            isEditing
              ? 'Modifiable uniquement via Stock → Entrée / Sortie (pour la traçabilité).'
              : 'En unités de base (bouteilles, kg, etc.). Un mouvement « Stock initial » sera créé.'
          }
        >
          <Input
            type="number"
            min="0"
            step={saleType === 'weight' ? '0.001' : '1'}
            value={form.stockQuantity}
            onChange={(e) => setForm({ ...form, stockQuantity: Number(e.target.value) })}
            disabled={isEditing}
            title={isEditing ? 'Modifiable via Stock → Entrée/Sortie' : undefined}
            className={isEditing ? 'cursor-not-allowed bg-slate-100 text-slate-500' : ''}
          />
        </FormField>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="Seuil d'alerte" required>
          <Input
            type="number"
            min="1"
            step="1"
            value={form.alertThreshold}
            onChange={(e) => setForm({ ...form, alertThreshold: Number(e.target.value) })}
          />
        </FormField>
        <FormField label="Unité de base">
          <select
            value={form.unit}
            onChange={(e) => {
              const newUnit = e.target.value
              setForm({ ...form, unit: newUnit })
              setSaleType(isWeightUnit(newUnit) ? 'weight' : 'unit')
            }}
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

      {/* Section Unités de vente */}
      <div className="border-t border-slate-200 pt-4">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Unités de vente</h3>
            <p className="mt-1 text-xs text-slate-500">
              Définissez comment ce produit peut être vendu. L'unité de base (facteur 1) est
              obligatoire. Ajoutez des packs ou cartons si nécessaire.
            </p>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={addSaleUnit}>
            <Plus className="mr-1 h-4 w-4" />
            Ajouter
          </Button>
        </div>

        <div className="space-y-3">
          {saleUnits.map((unit, index) => {
            const isBaseUnit = index === 0
            return (
              <div
                key={index}
                className={`grid grid-cols-1 gap-3 rounded-md border p-3 sm:grid-cols-12 ${
                  isBaseUnit ? 'border-blue-200 bg-blue-50' : 'border-slate-200'
                }`}
              >
                <div className="sm:col-span-4">
                  <label className="block text-xs font-medium text-slate-600">Nom</label>
                  <Input
                    value={unit.name}
                    onChange={(e) => updateSaleUnit(index, 'name', e.target.value)}
                    placeholder="Ex: Bouteille, Pack de 6, Carton de 24"
                    disabled={isBaseUnit && isEditing}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-600">
                    Facteur
                    {isBaseUnit && <span className="ml-1 text-blue-600">(base)</span>}
                  </label>
                  <Input
                    type="number"
                    min="0.001"
                    step="0.001"
                    value={unit.factor}
                    onChange={(e) => updateSaleUnit(index, 'factor', Number(e.target.value))}
                    disabled={isBaseUnit}
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-xs font-medium text-slate-600">Prix (FC)</label>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    value={unit.price}
                    onChange={(e) => updateSaleUnit(index, 'price', Number(e.target.value))}
                  />
                </div>
                <div className="flex items-end sm:col-span-3">
                  {!isBaseUnit && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => removeSaleUnit(index)}
                      className="text-red-600 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        <p className="mt-2 text-xs text-slate-500">
          💡 Exemple : pour un pack de 6 bouteilles, créez une unité "Pack de 6" avec
          facteur 6. Le stock est toujours géré en unités de base ({form.unit}).
        </p>
      </div>

      {/* ✅ Section Prix dégressif */}
      <div className="border-t border-slate-200 pt-4">
        <div className="mb-3">
          <h3 className="text-sm font-semibold text-slate-900">Prix dégressif (optionnel)</h3>
          <p className="mt-1 text-xs text-slate-500">
            Exemple : « 3 pièces pour 50 FC » au lieu de 3 × 25 = 75 FC. Laissez à 0 pour
            désactiver. Le système applique automatiquement le meilleur prix (quotient + reste).
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label="Taille du lot" hint="Nombre d'unités dans le lot">
            <Input
              type="number"
              min="0"
              step="1"
              value={form.lotSize}
              onChange={(e) => setForm({ ...form, lotSize: Number(e.target.value) })}
              placeholder="Ex: 3"
            />
          </FormField>
          <FormField label="Prix du lot (FC)" hint="Prix total pour ce lot">
            <Input
              type="number"
              min="0"
              step="1"
              value={form.lotPrice}
              onChange={(e) => setForm({ ...form, lotPrice: Number(e.target.value) })}
              placeholder="Ex: 50"
            />
          </FormField>
        </div>
          {form.lotSize > 1 && form.lotPrice > 0 && (
            <div className="mt-2 rounded-md bg-blue-50 p-2 text-xs text-blue-700">
              💡 7 {form.unit} ={' '}
              {Math.floor(7 / form.lotSize)} × {form.lotSize} {form.unit} ({Math.floor(7 / form.lotSize) * form.lotPrice} FC)
              {7 % form.lotSize > 0 && (
                <> + {7 % form.lotSize} {form.unit}</>
              )}
            </div>
          )}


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
          {saving ? 'Enregistrement...' : isEditing ? 'Mettre à jour' : 'Créer'}
        </Button>
      </div>
    </form>
  )
}