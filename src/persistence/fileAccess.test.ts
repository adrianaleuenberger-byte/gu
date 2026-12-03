import { describe, expect, it } from 'vitest';
import { assertProjectFileUnchanged, FileAccessError, ProjectFileConflictError } from './fileAccess';

describe('Dateizugriff und Konflikterkennung', () => {
  it('akzeptiert unveränderte Projektdatei-Fingerprints', () => {
    expect(() => assertProjectFileUnchanged('same-fingerprint', 'same-fingerprint')).not.toThrow();
  });

  it('blockiert das Speichern bei geänderter Projektdatei', () => {
    expect(() => assertProjectFileUnchanged('opened-version', 'newer-version')).toThrow(ProjectFileConflictError);
  });

  it('liefert eine verständliche Fehlermeldung für Konflikte', () => {
    try {
      assertProjectFileUnchanged('old', 'new');
    } catch (error) {
      expect(error).toBeInstanceOf(FileAccessError);
      expect((error as Error).message).toMatch(/seit dem Öffnen verändert/);
    }
  });
});
