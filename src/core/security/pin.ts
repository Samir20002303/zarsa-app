/**
 * Module de hachage et vérification du PIN.
 *
 * Le PIN n'est JAMAIS stocké en clair. On stocke uniquement son hash SHA-256.
 * La comparaison se fait entre le hash du PIN saisi et le hash stocké.
 *
 * ⚠️ Ce n'est PAS une sécurité forte (pas de sel, pas de KDF lent comme bcrypt).
 * Pour un POS offline avec un seul utilisateur, c'est une barrière contre l'accès casual.
 * Une vraie authentification multi-utilisateurs viendra avec le backend Django (post-MVP).
 */

const PIN_HASH_PREFIX = 'sha256:' as const

/**
 * Hache un PIN avec SHA-256 et retourne une chaîne préfixée.
 * Le préfixe permet de distinguer un PIN haché d'un PIN en clair (migration).
 */
export async function hashPin(pin: string): Promise<string> {
  if (!pin) {
    throw new Error('Le PIN ne peut pas être vide.')
  }

  const encoder = new TextEncoder()
  const data = encoder.encode(pin)
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  const hashHex = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('')

  return `${PIN_HASH_PREFIX}${hashHex}`
}

/**
 * Vérifie qu'un PIN correspond à un hash stocké.
 * Retourne false si le hash stocké est invalide ou en clair (ancienne version).
 */
export async function verifyPin(pin: string, storedHash: string): Promise<boolean> {
  if (!pin || !storedHash) return false

  // Si le hash stocké n'a pas le préfixe, c'est un ancien PIN en clair.
  // On refuse la comparaison directe : l'utilisateur devra reconfigurer son PIN.
  if (!storedHash.startsWith(PIN_HASH_PREFIX)) {
    return false
  }

  const inputHash = await hashPin(pin)
  return inputHash === storedHash
}

/**
 * Vérifie si une valeur stockée est déjà un hash (et non un PIN en clair).
 * Utile pour la migration : si un PIN en clair existe, on le remplace par son hash.
 */
export function isPinHashed(value: string | undefined): boolean {
  return typeof value === 'string' && value.startsWith(PIN_HASH_PREFIX)
}

/**
 * Génère un code de récupération lisible (format ZARSA-XXXX-XXXX).
 * Ce code est affiché UNE SEULE FOIS à la création du PIN.
 * Le commerçant doit le noter. Il permet de réinitialiser le PIN s'il l'oublie.
 */
export function generateRecoveryCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // sans I, O, 0, 1 (confusion)
  const block = () =>
    Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
  return `ZARSA-${block()}-${block()}`
}

/**
 * Vérifie un code de récupération contre son hash stocké.
 * On réutilise hashPin/verifyPin car c'est la même logique SHA-256.
 */
export async function verifyRecoveryCode(
  code: string,
  storedHash: string
): Promise<boolean> {
  return verifyPin(code.trim().toUpperCase(), storedHash)
}