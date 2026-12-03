import * as XLSX from 'xlsx';
import type { BkpCatalogEntry } from '../domain/models';

export interface BkpImportPreviewRow {
  rowNumber: number;
  number: string;
  description: string;
  errors: string[];
  entry: BkpCatalogEntry | null;
}

export interface BkpImportPreview {
  rows: BkpImportPreviewRow[];
  validEntries: BkpCatalogEntry[];
  errorCount: number;
}

export class BkpWorkbookError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'BkpWorkbookError';
  }
}

function normalizeHeader(value: unknown): string {
  return String(value ?? '').trim().toLocaleLowerCase('de-CH').replace(/[\s_-]+/g, '');
}

function cellText(value: unknown): string {
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return '';
}

function getHeaderIndex(headers: unknown[], aliases: readonly string[]): number {
  const normalized = headers.map(normalizeHeader);
  return normalized.findIndex((header) => aliases.includes(header));
}

export function parseBkpWorkbook(data: ArrayBuffer | Uint8Array): BkpImportPreview {
  let workbook: XLSX.WorkBook;
  try {
    workbook = XLSX.read(data, { type: 'array', cellDates: false });
  } catch (error) {
    throw new BkpWorkbookError('Die Excel-Datei konnte nicht gelesen werden.', { cause: error });
  }

  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) throw new BkpWorkbookError('Die Excel-Datei enthält kein Tabellenblatt.');
  const sheet = workbook.Sheets[firstSheetName];
  if (!sheet) throw new BkpWorkbookError('Das erste Tabellenblatt ist leer oder ungültig.');

  const matrix = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
    header: 1,
    raw: true,
    defval: '',
    blankrows: false,
  });
  const headers = matrix[0] ?? [];
  const numberColumn = getHeaderIndex(headers, ['bkp', 'nummer', 'bkpnummer', 'code']);
  const descriptionColumn = getHeaderIndex(headers, ['bezeichnung', 'beschreibung', 'name']);
  if (numberColumn < 0 || descriptionColumn < 0) {
    throw new BkpWorkbookError('Erwartete Spalten: «Nummer» und «Bezeichnung».');
  }

  const seenNumbers = new Set<string>();
  const rows: BkpImportPreviewRow[] = [];
  for (let index = 1; index < matrix.length; index += 1) {
    const rawRow = matrix[index] ?? [];
    if (rawRow.every((cell) => cellText(cell) === '')) continue;

    const number = cellText(rawRow[numberColumn]);
    const description = cellText(rawRow[descriptionColumn]);
    const errors: string[] = [];
    if (!number) errors.push('BKP-Nummer fehlt.');
    else if (!/^\d{1,3}(?:\.\d+)*$/.test(number)) errors.push('BKP-Nummer ist ungültig.');
    if (!description) errors.push('Bezeichnung fehlt.');
    const normalizedNumber = number.toLocaleLowerCase('de-CH');
    if (number && seenNumbers.has(normalizedNumber)) errors.push('BKP-Nummer ist doppelt.');
    if (number) seenNumbers.add(normalizedNumber);

    const entry = errors.length === 0
      ? { id: `import-${number}`, number, description, sortOrder: rows.length }
      : null;
    rows.push({ rowNumber: index + 1, number, description, errors, entry });
  }

  if (rows.length === 0) throw new BkpWorkbookError('Die Excel-Datei enthält keine BKP-Datenzeilen.');
  const validEntries = rows.flatMap((row) => (row.entry ? [row.entry] : []));
  return {
    rows,
    validEntries,
    errorCount: rows.reduce((count, row) => count + row.errors.length, 0),
  };
}

export function createBkpWorkbook(entries: readonly BkpCatalogEntry[]): Uint8Array {
  const rows: (string | number)[][] = [
    ['Nummer', 'Bezeichnung'],
    ...[...entries]
      .sort((a, b) => a.sortOrder - b.sortOrder || a.number.localeCompare(b.number, 'de-CH', { numeric: true }))
      .map((entry) => [entry.number, entry.description]),
  ];
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet(rows), 'BKP-Stamm');
  const output = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  return output instanceof Uint8Array ? output : new Uint8Array(output as ArrayBuffer);
}
