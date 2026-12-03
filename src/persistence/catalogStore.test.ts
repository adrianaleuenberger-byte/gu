import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_BKP_CATALOG } from '../domain/catalog';
import type { BkpCatalogEntry } from '../domain/models';
import { listBkpCatalog, mergeBkpCatalog, replaceBkpCatalog } from './catalogStore';

async function resetCatalogDatabase(): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    const request = indexedDB.deleteDatabase('gu-bauplanung-catalog');
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error('Catalog database remained blocked.'));
  });
}

beforeEach(resetCatalogDatabase);

describe('Lokaler BKP-Stamm', () => {
  it('legt beim ersten Zugriff die zehn BKP-Hauptgruppen an', async () => {
    const entries = await listBkpCatalog();
    expect(entries).toHaveLength(10);
    expect(entries[0]?.number).toBe('0');
    expect(entries[9]?.number).toBe('9');
  });

  it('ersetzt den Stamm nur mit eindeutigen BKP-Nummern', async () => {
    const duplicate: BkpCatalogEntry[] = [
      { id: 'a', number: '211', description: 'A', sortOrder: 0 },
      { id: 'b', number: '211', description: 'B', sortOrder: 1 },
    ];
    await expect(replaceBkpCatalog(duplicate)).rejects.toThrow(/doppelt/);
    expect(await listBkpCatalog()).toHaveLength(DEFAULT_BKP_CATALOG.length);
  });

  it('führt Importzeilen nach BKP-Nummer zusammen und behält bestehende IDs', async () => {
    const result = await mergeBkpCatalog([
      { id: 'import-2', number: '2', description: 'Gebäude aktualisiert', sortOrder: 0 },
      { id: 'import-211', number: '211', description: 'Baumeisterarbeiten', sortOrder: 1 },
    ]);

    const building = result.find((entry) => entry.number === '2');
    const masonry = result.find((entry) => entry.number === '211');
    expect(building?.id).toBe('default-bkp-2');
    expect(building?.description).toBe('Gebäude aktualisiert');
    expect(masonry?.description).toBe('Baumeisterarbeiten');
    expect(result).toHaveLength(11);
  });
});
