import type { ProductionPart } from './projectRules'

export type StudioProject = {
  id: string
  title: string
  episode: string
  status: 'planning' | 'production' | 'review' | 'complete'
  notes: string
  parts: ProductionPart[]
  updatedAt: string
}

const DB_NAME = 'desi-ai-3d-video-studio'
const DB_VERSION = 1
const PROJECT_STORE = 'projects'
const ASSET_STORE = 'assets'

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) {
      reject(new Error('इस ब्राउज़र में IndexedDB उपलब्ध नहीं है।'))
      return
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(PROJECT_STORE)) db.createObjectStore(PROJECT_STORE, { keyPath: 'id' })
      if (!db.objectStoreNames.contains(ASSET_STORE)) db.createObjectStore(ASSET_STORE, { keyPath: 'id' })
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('डेटाबेस नहीं खुल सका।'))
  })
}

async function runRequest<T>(storeName: string, mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDatabase()
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, mode)
    const request = action(transaction.objectStore(storeName))
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('डेटा सेव नहीं हो सका।'))
    transaction.oncomplete = () => db.close()
    transaction.onerror = () => reject(transaction.error ?? new Error('डेटाबेस ट्रांजैक्शन विफल हुआ।'))
  })
}

export const listProjects = () => runRequest<StudioProject[]>(PROJECT_STORE, 'readonly', store => store.getAll())
export const saveProject = (project: StudioProject) => runRequest<IDBValidKey>(PROJECT_STORE, 'readwrite', store => store.put(project))
export const deleteProject = (id: string) => runRequest<undefined>(PROJECT_STORE, 'readwrite', store => store.delete(id))

export type StoredAsset = { id: string; name: string; type: string; blob: Blob; updatedAt: string }
export const getAsset = (id: string) => runRequest<StoredAsset | undefined>(ASSET_STORE, 'readonly', store => store.get(id))
export const saveAsset = (asset: StoredAsset) => runRequest<IDBValidKey>(ASSET_STORE, 'readwrite', store => store.put(asset))

export async function exportBackup(): Promise<Blob> {
  const [projects, assets] = await Promise.all([
    listProjects(),
    runRequest<StoredAsset[]>(ASSET_STORE, 'readonly', store => store.getAll()),
  ])
  const assetPayload = await Promise.all(assets.map(async asset => ({
    ...asset,
    blobData: await asset.blob.arrayBuffer().then(buffer => Array.from(new Uint8Array(buffer))),
    blob: undefined,
  })))
  return new Blob([JSON.stringify({ format: 'desi-ai-studio-backup', version: 1, exportedAt: new Date().toISOString(), projects, assets: assetPayload })], { type: 'application/json' })
}

export async function importBackup(file: File): Promise<void> {
  const data = JSON.parse(await file.text()) as { format?: string; version?: number; projects?: StudioProject[]; assets?: Array<Omit<StoredAsset, 'blob'> & { blobData: number[] }> }
  if (data.format !== 'desi-ai-studio-backup' || data.version !== 1 || !Array.isArray(data.projects) || !Array.isArray(data.assets)) {
    throw new Error('यह Desi Studio का मान्य बैकअप नहीं है।')
  }
  await Promise.all(data.projects.map(project => saveProject(project)))
  await Promise.all(data.assets.map(asset => saveAsset({
    id: asset.id, name: asset.name, type: asset.type,
    blob: new Blob([new Uint8Array(asset.blobData)], { type: asset.type }),
    updatedAt: asset.updatedAt,
  })))
}
