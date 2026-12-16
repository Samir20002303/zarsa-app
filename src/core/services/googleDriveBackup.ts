import { exportDatabase, validateBackup, importDatabase, type BackupData } from '@/core/database/backup'

const DRIVE_API = 'https://www.googleapis.com/drive/v3'
const UPLOAD_API = 'https://www.googleapis.com/upload/drive/v3'

/**
 * Upload une sauvegarde vers appDataFolder.
 * @param accessToken Token OAuth Google (obtenu via Google Sign-In)
 */
export async function uploadBackupToDrive(accessToken: string): Promise<string> {
  const backup = await exportDatabase()
  const json = JSON.stringify(backup)
  const date = new Date().toISOString().slice(0, 10)
  const fileName = `pos-backup-${date}.json`

  const metadata = {
    name: fileName,
    parents: ['appDataFolder'],
  }

  const form = new FormData()
  form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }))
  form.append('file', new Blob([json], { type: 'application/json' }))

  const response = await fetch(`${UPLOAD_API}/files?uploadType=multipart`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}` },
    body: form,
  })

  if (!response.ok) {
    throw new Error(`Erreur upload Drive: ${response.status}`)
  }

  const result = await response.json()
  return result.id
}

/**
 * Liste les sauvegardes dans appDataFolder (plus récentes en premier).
 */
export async function listBackupsFromDrive(
  accessToken: string
): Promise<Array<{ id: string; name: string; createdTime: string }>> {
  const response = await fetch(
    `${DRIVE_API}/files?spaces=appDataFolder&fields=files(id,name,createdTime)&orderBy=createdTime desc`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  )

  if (!response.ok) {
    throw new Error(`Erreur liste Drive: ${response.status}`)
  }

  const result = await response.json()
  return result.files ?? []
}

/**
 * Télécharge et restaure une sauvegarde depuis Drive.
 */
export async function restoreBackupFromDrive(
  fileId: string,
  accessToken: string
): Promise<void> {
  const response = await fetch(`${DRIVE_API}/files/${fileId}?alt=media`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })

  if (!response.ok) {
    throw new Error(`Erreur téléchargement Drive: ${response.status}`)
  }

  const json = await response.json()
  if (!validateBackup(json)) {
    throw new Error('Fichier de sauvegarde invalide.')
  }

  await importDatabase(json as BackupData)
}