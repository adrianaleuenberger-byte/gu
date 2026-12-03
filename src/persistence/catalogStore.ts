import { DEFAULT_BKP_CATALOG } from '../domain/catalog';
import type { BkpCatalogEntry } from '../domain/models';

const DATABASE_NAME = 'gu-bauplanung-catalog';
const DATABASE_VERSION = 1;
const STORE_NAME = 'bkp-catalog';

export class BkpCatalogError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'BkpCatalogError';
  }
}

function openCatalogDatabase(): Promise<IDBDatabase> {
  if (typeof indexedDB === 'undefined') {
    return Promise.reject(new BkpCatalogError('Dieser Browser unterstützt keine lokale BKP-Verwaltung.'));
  }

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
    request.onupgradeneeded = () => {
      const store = request.result.createObjectStore(STORE_NAME, { keyPath: 'id' });
      for (const entry of DEFAULT_BKP_CATALOG) store.put(entry);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(new BkpCatalogError('Der BKP-Stamm konnte nicht geöffnet werden.', { cause: request.error }));
  });
}

function validateEntries(entries: readonly BkpCatalogEntry[]): void {
  const numbers = new Set<string>();
  const ids = new Set<string>();
  for (const entry of entries) {
    const number = entry.number.trim();
    if (!number || !entry.description.trim()) {
      throw new BkpCatalogError('Jeder BKP-Eintrag braucht eine Nummer und eine Bezeichnung.');
    }
    if (numbers.has(number)) throw new BkpCatalogError(`Die BKP-Nummer «${number}» ist doppelt.`);
    if (ids.has(entry.id)) throw new BkpCatalogError(`Die Eintragskennung «${entry.id}» ist doppelt.`);
    numbers.add(number);
    ids.add(entry.id);
  }
}

function sortEntries(entries: BkpCatalogEntry[]): BkpCatalogEntry[] {
  return entries.sort(
    (a, b) => a.sortOrder - b.sortOrder || a.number.localeCompare(b.number, 'de-CH', { numeric: true }),
  );
}

export async function listBkpCatalog(): Promise<BkpCatalogEntry[]> {
  const database = await openCatalogDatabase();
  try {
    return await new Promise<BkpCatalogEntry[]>((resolve, reject) => {
      const request = database.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).getAll();
      request.onsuccess = () => resolve(sortEntries(request.result as BkpCatalogEntry[]));
      request.onerror = () => reject(new BkpCatalogError('Der BKP-Stamm konnte nicht gelesen werden.', { cause: request.error }));
    });
  } finally {
    database.close();
  }
}

export async function replaceBkpCatalog(entries: readonly BkpCatalogEntry[]): Promise<BkpCatalogEntry[]> {
  validateEntries(entries);
  const database = await openCatalogDatabase();
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      store.clear();
      for (const entry of entries) store.put({ ...entry, number: entry.number.trim(), description: entry.description.trim() });
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(new BkpCatalogError('Der BKP-Stamm konnte nicht ersetzt werden.', { cause: transaction.error }));
      transaction.onabort = () => reject(new BkpCatalogError('Der BKP-Stamm konnte nicht ersetzt werden.', { cause: transaction.error }));
    });
  } finally {
    database.close();
  }
  return listBkpCatalog();
}

export async function mergeBkpCatalog(imported: readonly BkpCatalogEntry[]): Promise<BkpCatalogEntry[]> {
  validateEntries(imported);
  const existing = await listBkpCatalog();
  const byNumber = new Map(existing.map((entry) => [entry.number, entry]));
  let nextOrder = existing.reduce((max, entry) => Math.max(max, entry.sortOrder), -1) + 1;

  for (const item of imported) {
    const old = byNumber.get(item.number);
    byNumber.set(item.number, {
      id: old?.id ?? `bkp-${globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${nextOrder}`}`,
      number: item.number.trim(),
      description: item.description.trim(),
      sortOrder: old?.sortOrder ?? nextOrder++,
    });
  }
  return replaceBkpCatalog([...byNumber.values()]);
}

export async function deleteBkpCatalogEntry(id: string): Promise<void> {
  const database = await openCatalogDatabase();
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, 'readwrite');
      transaction.objectStore(STORE_NAME).delete(id);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(new BkpCatalogError('Der BKP-Eintrag konnte nicht gelöscht werden.', { cause: transaction.error }));
      transaction.onabort = () => reject(new BkpCatalogError('Der BKP-Eintrag konnte nicht gelöscht werden.', { cause: transaction.error }));
    });
  } finally {
    database.close();
  }
}
