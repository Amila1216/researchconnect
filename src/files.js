// Attachments stay in IndexedDB. Only metadata is kept in the demo state.
const databaseName = 'researchconnect-files-v1'

function withFiles(mode, run) {
  return new Promise((resolve, reject) => {
    const opening = indexedDB.open(databaseName, 1)
    opening.onupgradeneeded = () => opening.result.createObjectStore('attachments')
    opening.onerror = () => reject(opening.error)
    opening.onsuccess = () => {
      const db = opening.result
      const tx = db.transaction('attachments', mode)
      const request = run(tx.objectStore('attachments'))
      tx.oncomplete = () => {
        db.close()
        resolve(request.result)
      }
      tx.onabort = () => {
        db.close()
        reject(tx.error)
      }
    }
  })
}

export async function saveFile(file) {
  const key = crypto.randomUUID()
  await withFiles('readwrite', (store) => store.put(file, key))
  return { key, name: file.name, size: file.size }
}

export async function downloadFile({ key, name }) {
  const file = await withFiles('readonly', (store) => store.get(key))
  if (!file) throw new Error('This attachment is no longer stored on this device.')
  const link = document.createElement('a')
  link.download = name
  link.href = URL.createObjectURL(file)
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 30000)
}

export function clearFiles() {
  return withFiles('readwrite', (store) => store.clear())
}
