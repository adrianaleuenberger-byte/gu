import type { ProjectFileHandle } from './fileAccess';

const DATABASE_NAME = 'gu-bauplanung-local';
const DATABASE_VERSION = 1;
const STORE_NAME = 'recent-projects';
const MAX_RECENT_PROJECTS = 5;

export interface RecentProjectRecord {
  id: string;
  projectId: string;
  projectName: string;
  fileName: string;
  lastOpenedAt: string;
  handle: ProjectFileHandle;
}

export class RecentProjectsError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'RecentProjectsError';
  }
}

function openDatabase(): Promise<IDBDatabase> {
  if (typeof indexedDB === 'undefined') {
    return Promise.reject(new RecentProjectsError('Dieser Browser unterstützt die lokale Projektliste nicht.'));
  }

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(new RecentProjectsError('Die lokale Projektliste konnte nicht geöffnet werden.', { cause: request.error }));
    request.onblocked = () => reject(new RecentProjectsError('Die lokale Projektliste ist noch in einem anderen Tab geöffnet.'));
  });
}

function sortRecent(records: RecentProjectRecord[]): RecentProjectRecord[] {
  return records.sort((a, b) => b.lastOpenedAt.localeCompare(a.lastOpenedAt));
}

export async function listRecentProjects(): Promise<RecentProjectRecord[]> {
  const database = await openDatabase();
  try {
    const records = await new Promise<RecentProjectRecord[]>((resolve, reject) => {
      const request = database.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).getAll();
      request.onsuccess = () => resolve(request.result as RecentProjectRecord[]);
      request.onerror = () => reject(new RecentProjectsError('Die zuletzt geöffneten Projekte konnten nicht gelesen werden.', { cause: request.error }));
    });
    return sortRecent(records).slice(0, MAX_RECENT_PROJECTS);
  } finally {
    database.close();
  }
}

async function sameHandleId(
  handle: ProjectFileHandle,
  records: readonly RecentProjectRecord[],
): Promise<string | undefined> {
  if (!handle.isSameEntry) return undefined;
  for (const record of records) {
    if (!record.handle.isSameEntry) continue;
    try {
      if (await handle.isSameEntry(record.handle)) return record.id;
    } catch {
      // A stale or revoked permission must not prevent remembering the newly selected file.
    }
  }
  return undefined;
}

function createEntryId(): string {
  return globalThis.crypto?.randomUUID?.() ?? `recent-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export async function rememberProjectFile(
  handle: ProjectFileHandle,
  projectId: string,
  projectName: string,
): Promise<RecentProjectRecord[]> {
  const previous = await listRecentProjects();
  const id = await sameHandleId(handle, previous) ?? createEntryId();
  const record: RecentProjectRecord = {
    id,
    projectId,
    projectName,
    fileName: handle.name,
    lastOpenedAt: new Date().toISOString(),
    handle,
  };

  const database = await openDatabase();
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.getAll();
      request.onsuccess = () => {
        const existing = request.result as RecentProjectRecord[];
        const retained = sortRecent(existing.filter((entry) => entry.id !== id));
        store.put(record);
        for (const stale of retained.slice(MAX_RECENT_PROJECTS - 1)) store.delete(stale.id);
      };
      request.onerror = () => transaction.abort();
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(new RecentProjectsError('Die Projektdatei konnte nicht in der Merkliste gespeichert werden.', { cause: transaction.error }));
      transaction.onabort = () => reject(new RecentProjectsError('Die Projektdatei konnte nicht in der Merkliste gespeichert werden.', { cause: transaction.error }));
    });
  } finally {
    database.close();
  }
  return listRecentProjects();
}

export async function getRecentProject(id: string): Promise<RecentProjectRecord | undefined> {
  const database = await openDatabase();
  try {
    return await new Promise<RecentProjectRecord | undefined>((resolve, reject) => {
      const request = database.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).get(id);
      request.onsuccess = () => resolve(request.result as RecentProjectRecord | undefined);
      request.onerror = () => reject(new RecentProjectsError('Der gespeicherte Dateiverweis konnte nicht gelesen werden.', { cause: request.error }));
    });
  } finally {
    database.close();
  }
}

export async function removeRecentProject(id: string): Promise<void> {
  const database = await openDatabase();
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, 'readwrite');
      transaction.objectStore(STORE_NAME).delete(id);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(new RecentProjectsError('Der Eintrag konnte nicht entfernt werden.', { cause: transaction.error }));
      transaction.onabort = () => reject(new RecentProjectsError('Der Eintrag konnte nicht entfernt werden.', { cause: transaction.error }));
    });
  } finally {
    database.close();
  }
}

export async function clearRecentProjects(): Promise<void> {
  const database = await openDatabase();
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, 'readwrite');
      transaction.objectStore(STORE_NAME).clear();
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(new RecentProjectsError('Die Projektliste konnte nicht geleert werden.', { cause: transaction.error }));
      transaction.onabort = () => reject(new RecentProjectsError('Die Projektliste konnte nicht geleert werden.', { cause: transaction.error }));
    });
  } finally {
    database.close();
  }
}
