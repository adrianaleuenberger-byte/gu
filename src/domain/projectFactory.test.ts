import { describe, expect, it } from 'vitest';
import { createEmptyProject } from './projectFactory';
import type { BkpCatalogEntry } from './models';

const catalog: BkpCatalogEntry[] = [
  { id: 'b', number: '211', description: 'Baumeister', sortOrder: 1 },
  { id: 'a', number: '21', description: 'Rohbau', sortOrder: 0 },
];

describe('Projektvorlage', () => {
  it('erstellt ein leeres Projekt mit sortiertem BKP-Snapshot', () => {
    const project = createEmptyProject('  Musterbau  ', catalog);
    expect(project.name).toBe('Musterbau');
    expect(project.bkpItems.map((item) => item.bkpNumber)).toEqual(['21', '211']);
    expect(project.bkpItems.every((item) => item.kvCents === null && item.offers.length === 0)).toBe(true);
    expect(project.customerContractCents).toBeNull();
  });
});
