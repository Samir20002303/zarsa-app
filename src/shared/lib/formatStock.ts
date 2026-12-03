/**
 * Formate une quantité de stock pour l'affichage.
 * - g → kg (si >= 1000)
 * - ml → L (si >= 1000)
 * - sinon, affichage normal
 */
export function formatStock(quantity: number, unit: string): string {
  // Grammes → kg
  if (unit === 'g' && Math.abs(quantity) >= 1000) {
    const kg = quantity / 1000
    // Affiche 98.75 kg (pas 98.750 kg)
    return `${kg.toFixed(2).replace(/\.?0+$/, '')} kg`
  }

  // Millilitres → litres
  if (unit === 'ml' && Math.abs(quantity) >= 1000) {
    const liters = quantity / 1000
    return `${liters.toFixed(2).replace(/\.?0+$/, '')} L`
  }

  // Sinon, affichage normal
  return `${quantity} ${unit}`
}