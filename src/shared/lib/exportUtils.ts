/**
 * Génère un fichier CSV et le télécharge.
 */
export function downloadCSV(filename: string, rows: Array<Record<string, string | number>>): void {
  if (rows.length === 0) {
    alert('Aucune donnée à exporter.')
    return
  }

  const headers = Object.keys(rows[0])
  const csvContent = [
    headers.join(';'),
    ...rows.map((row) =>
      headers.map((h) => {
        const value = row[h]
        const str = String(value ?? '')
        return str.includes(';') || str.includes('"') || str.includes('\n')
          ? `"${str.replace(/"/g, '""')}"`
          : str
      }).join(';')
    ),
  ].join('\n')

  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

/**
 * Ouvre la boîte d'impression du navigateur.
 */
export function printReport(): void {
  window.print()
}