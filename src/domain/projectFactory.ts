import type { BkpCatalogEntry, ProjectData } from './models';

function createId(): string {
  return globalThis.crypto?.randomUUID?.() ?? `project-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function createEmptyProject(name: string, catalog: readonly BkpCatalogEntry[]): ProjectData {
  const now = new Date().toISOString();
  const snapshot = [...catalog]
    .sort((a, b) => a.sortOrder - b.sortOrder || a.number.localeCompare(b.number, 'de-CH', { numeric: true }))
    .map((entry) => ({ ...entry }));

  return {
    schemaVersion: 1,
    id: createId(),
    name: name.trim(),
    createdAt: now,
    updatedAt: now,
    catalogSnapshot: snapshot,
    bkpItems: snapshot.map((entry) => ({
      bkpNumber: entry.number,
      description: entry.description,
      kvCents: null,
      offers: [],
      acceptedOfferId: null,
      invoices: [],
      settled: false,
      forceVisible: false,
    })),
    customerContractCents: null,
    customerInvoices: [],
  };
}
