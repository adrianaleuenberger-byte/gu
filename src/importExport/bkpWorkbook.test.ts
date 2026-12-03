import { describe, expect, it } from 'vitest';
import * as XLSX from 'xlsx';
import { createBkpWorkbook, parseBkpWorkbook } from './bkpWorkbook';
import type { BkpCatalogEntry } from '../domain/models';

function workbookBytes(rows: (string | number)[][]): Uint8Array {
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet(rows), 'BKP');
  const data = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  return data instanceof Uint8Array ? data : new Uint8Array(data as ArrayBuffer);
}

describe('BKP-Excel-Import und -Export', () => {
  it('exportiert Nummer und Bezeichnung und kann die Datei wieder einlesen', () => {
    const entries: BkpCatalogEntry[] = [
      { id: 'bkp-211', number: '211', description: 'Baumeisterarbeiten', sortOrder: 1 },
      { id: 'bkp-21', number: '21', description: 'Rohbau', sortOrder: 0 },
    ];

    const preview = parseBkpWorkbook(createBkpWorkbook(entries));
    expect(preview.errorCount).toBe(0);
    expect(preview.validEntries.map(({ number, description }) => [number, description])).toEqual([
      ['21', 'Rohbau'],
      ['211', 'Baumeisterarbeiten'],
    ]);
  });

  it('zeigt doppelte und unvollständige Zeilen als Importfehler an', () => {
    const preview = parseBkpWorkbook(workbookBytes([
      ['Nummer', 'Bezeichnung'],
      ['211', 'Baumeisterarbeiten'],
      ['211', 'Doppelte Nummer'],
      ['', 'Nummer fehlt'],
    ]));

    expect(preview.validEntries).toHaveLength(1);
    expect(preview.errorCount).toBe(2);
    expect(preview.rows[1]?.errors).toContain('BKP-Nummer ist doppelt.');
    expect(preview.rows[2]?.errors).toContain('BKP-Nummer fehlt.');
  });

  it('lehnt Tabellen ohne erwartete Spalten ab', () => {
    expect(() => parseBkpWorkbook(workbookBytes([['Kostenart', 'Titel'], ['211', 'Werk']]))).toThrow(/Spalten/);
  });
});
