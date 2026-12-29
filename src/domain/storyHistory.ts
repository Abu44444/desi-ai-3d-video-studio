export type VersionSnapshot<T> = {
  id: string
  label: string
  createdAt: string
  value: T
}

export type VersionHistory<T> = {
  versions: VersionSnapshot<T>[]
  currentIndex: number
}

export type VersionHistoryOptions<T> = {
  label?: string
  now?: () => string
  createId?: () => string
  equals?: (left: T, right: T) => boolean
  limit?: number
}

const defaultEquals = <T,>(left: T, right: T) => JSON.stringify(left) === JSON.stringify(right)

function makeSnapshot<T>(value: T, options: VersionHistoryOptions<T>): VersionSnapshot<T> {
  return {
    id: (options.createId ?? (() => crypto.randomUUID()))(),
    label: options.label?.trim() || 'Saved version',
    createdAt: (options.now ?? (() => new Date().toISOString()))(),
    value,
  }
}

/** Creates the first immutable snapshot for a document. */
export function createVersionHistory<T>(
  value: T,
  options: VersionHistoryOptions<T> = {},
): VersionHistory<T> {
  return { versions: [makeSnapshot(value, options)], currentIndex: 0 }
}

/**
 * Appends a snapshot. Saving after undo deliberately drops the redo branch,
 * and identical consecutive values do not create noisy duplicate versions.
 */
export function appendVersion<T>(
  history: VersionHistory<T>,
  value: T,
  options: VersionHistoryOptions<T> = {},
): VersionHistory<T> {
  const equals = options.equals ?? defaultEquals
  const safeVersions = history.versions.slice(0, history.currentIndex + 1)
  const current = safeVersions[safeVersions.length - 1]
  if (current && equals(current.value, value)) {
    return { versions: safeVersions, currentIndex: safeVersions.length - 1 }
  }

  const limit = Math.max(2, Math.floor(options.limit ?? 30))
  const versions = [...safeVersions, makeSnapshot(value, options)]
  const trimmed = versions.slice(-limit)
  return { versions: trimmed, currentIndex: trimmed.length - 1 }
}

export function undoVersion<T>(history: VersionHistory<T>): VersionHistory<T> {
  if (history.currentIndex <= 0 || history.versions.length === 0) return history
  return { ...history, currentIndex: history.currentIndex - 1 }
}

export function redoVersion<T>(history: VersionHistory<T>): VersionHistory<T> {
  if (history.currentIndex >= history.versions.length - 1) return history
  return { ...history, currentIndex: history.currentIndex + 1 }
}

export function currentVersion<T>(history: VersionHistory<T>): VersionSnapshot<T> | null {
  return history.versions[history.currentIndex] ?? null
}

export function canUndo<T>(history: VersionHistory<T>): boolean {
  return history.versions.length > 0 && history.currentIndex > 0
}

export function canRedo<T>(history: VersionHistory<T>): boolean {
  return history.currentIndex >= 0 && history.currentIndex < history.versions.length - 1
}
