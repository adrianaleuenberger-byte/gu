import { describe, expect, it, vi } from 'vitest';
import { assertProjectFileUnchanged, chooseProjectSaveTarget, FileAccessError, ProjectFileConflictError } from './fileAccess';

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

  it('zeigt den ursprünglichen Chrome-Fehler, wenn der Speichern-Dialog abgelehnt wird', async () => {
    const previousDescriptor = Object.getOwnPropertyDescriptor(window, 'showSaveFilePicker');
    const savePicker = vi.fn().mockRejectedValue(new DOMException('Must be handling a user gesture', 'SecurityError'));
    Object.defineProperty(window, 'showSaveFilePicker', { configurable: true, value: savePicker });

    try {
      await expect(chooseProjectSaveTarget('Demo.gu-projekt'))
        .rejects.toThrow(/SecurityError: Must be handling a user gesture/);
      expect(savePicker).toHaveBeenCalledWith({ suggestedName: 'Demo.gu-projekt' });
    } finally {
      if (previousDescriptor) {
        Object.defineProperty(window, 'showSaveFilePicker', previousDescriptor);
      } else {
        Reflect.deleteProperty(window, 'showSaveFilePicker');
      }
    }
  });
});
