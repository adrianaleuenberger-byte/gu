import type { BkpCatalogEntry } from './models';

// Publicly shown BKP 2017 main groups only. Import the company's licensed detailed catalog as XLSX.
export const DEFAULT_BKP_CATALOG: BkpCatalogEntry[] = [
  { id: 'default-bkp-0', number: '0', description: 'Grundstück', sortOrder: 0 },
  { id: 'default-bkp-1', number: '1', description: 'Vorbereitungsarbeiten', sortOrder: 1 },
  { id: 'default-bkp-2', number: '2', description: 'Gebäude', sortOrder: 2 },
  { id: 'default-bkp-3', number: '3', description: 'Betriebseinrichtungen', sortOrder: 3 },
  { id: 'default-bkp-4', number: '4', description: 'Umgebung', sortOrder: 4 },
  { id: 'default-bkp-5', number: '5', description: 'Baunebenkosten', sortOrder: 5 },
  { id: 'default-bkp-6', number: '6', description: 'Reserve', sortOrder: 6 },
  { id: 'default-bkp-7', number: '7', description: 'Reserve', sortOrder: 7 },
  { id: 'default-bkp-8', number: '8', description: 'Reserve', sortOrder: 8 },
  { id: 'default-bkp-9', number: '9', description: 'Ausstattung', sortOrder: 9 },
];
