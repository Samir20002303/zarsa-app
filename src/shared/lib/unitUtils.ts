const WEIGHT_VOLUME_UNITS = [
  'kg',
  'g',
  'l',
  'ml',
  'kilogramme',
  'gramme',
  'litre',
  'millilitre',
]

/**
 * Retourne true si l'unité est un poids ou un volume (kg, g, l, ml).
 * Dans ce cas, les quantités décimales sont autorisées.
 */
export function isWeightOrVolumeUnit(unit: string): boolean {
  return WEIGHT_VOLUME_UNITS.includes(unit.toLowerCase())
}

/**
 * Retourne le step approprié pour un input de quantité.
 * - 0.001 pour poids/volume (25.5 kg, 1.25 kg)
 * - 1 pour les unités entières (pièce, paquet, boîte)
 */
export function getQuantityStep(unit: string): string {
  return isWeightOrVolumeUnit(unit) ? '0.001' : '1'
}

/**
 * Retourne le min approprié pour un input de quantité.
 * - 0.001 pour poids/volume (0.5 kg minimum)
 * - 1 pour les unités entières
 */
export function getQuantityMin(unit: string): string {
  return isWeightOrVolumeUnit(unit) ? '0.001' : '1'
}