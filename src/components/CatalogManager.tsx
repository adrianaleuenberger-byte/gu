import { useEffect, useRef, useState } from 'react';
import { createBkpWorkbook, parseBkpWorkbook, type BkpImportPreview } from '../importExport/bkpWorkbook';
import type { BkpCatalogEntry } from '../domain/models';
import { mergeBkpCatalog, replaceBkpCatalog } from '../persistence/catalogStore';
import { toArrayBuffer } from '../persistence/blobUtils';

interface CatalogManagerProps {
  open: boolean;
  entries: BkpCatalogEntry[];
  onClose: () => void;
  onCatalogChange: (entries: BkpCatalogEntry[]) => void;
}

function newId(): string {
  return globalThis.crypto?.randomUUID?.() ?? `bkp-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function downloadWorkbook(entries: BkpCatalogEntry[]) {
  const blob = new Blob([toArrayBuffer(createBkpWorkbook(entries))], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'BKP-Stamm.xlsx';
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function CatalogManager({ open, entries, onClose, onCatalogChange }: CatalogManagerProps) {
  const [draft, setDraft] = useState<BkpCatalogEntry[]>(entries);
  const [preview, setPreview] = useState<BkpImportPreview | null>(null);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setDraft(entries);
  }, [entries, open]);

  if (!open) return null;

  const updateEntry = (id: string, change: Partial<BkpCatalogEntry>) => {
    setDraft((current) => current.map((entry) => entry.id === id ? { ...entry, ...change } : entry));
  };

  const saveDraft = async () => {
    try {
      const normalized = draft.map((entry, index) => ({ ...entry, number: entry.number.trim(), description: entry.description.trim(), sortOrder: index }));
      const saved = await replaceBkpCatalog(normalized);
      onCatalogChange(saved);
      setError('');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Der BKP-Stamm konnte nicht gespeichert werden.');
    }
  };

  const importFile = async (file?: File) => {
    if (!file) return;
    try {
      setPreview(parseBkpWorkbook(await file.arrayBuffer()));
      setError('');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Die Excel-Datei konnte nicht gelesen werden.');
      setPreview(null);
    }
  };

  const applyImport = async (mode: 'replace' | 'merge') => {
    if (!preview || preview.errorCount > 0) return;
    if (mode === 'replace' && !window.confirm('Den gesamten bisherigen BKP-Stamm durch den Excel-Inhalt ersetzen?')) return;
    try {
      const saved = mode === 'replace'
        ? await replaceBkpCatalog(preview.validEntries)
        : await mergeBkpCatalog(preview.validEntries);
      setDraft(saved);
      onCatalogChange(saved);
      setPreview(null);
      setError('Import abgeschlossen.');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Der Excel-Inhalt konnte nicht übernommen werden.');
    }
  };

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="modal catalog-modal" role="dialog" aria-modal="true" aria-labelledby="catalog-title">
        <div className="modal-heading">
          <div><p className="eyebrow">Stammverwaltung</p><h2 id="catalog-title">BKP-Stamm</h2></div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Schliessen">✕</button>
        </div>
        <p className="muted">Der Stamm wird lokal in diesem Browser gespeichert. Bestehende Projekte behalten ihren BKP-Snapshot. Detaillierte Firmenkataloge können per Excel importiert werden.</p>

        <div className="catalog-toolbar">
          <button className="button" type="button" onClick={() => setDraft((current) => [...current, { id: newId(), number: '', description: '', sortOrder: current.length }])}>+ BKP hinzufügen</button>
          <button className="button button-secondary" type="button" onClick={() => inputRef.current?.click()}>Excel importieren</button>
          <button className="button button-secondary" type="button" onClick={() => downloadWorkbook(draft)}>Excel exportieren</button>
          <input ref={inputRef} className="visually-hidden" type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" onChange={(event) => { void importFile(event.target.files?.[0]); event.currentTarget.value = ''; }} />
        </div>

        {error && <p className={error.includes('abgeschlossen') ? 'success-message' : 'error-message'} role="status">{error}</p>}
        {preview && (
          <div className="import-preview">
            <div className="panel-heading"><strong>Importvorschau · {preview.rows.length} Zeilen</strong><span>{preview.errorCount ? `${preview.errorCount} Fehler` : 'Keine Fehler'}</span></div>
            <div className="preview-table-wrap"><table className="preview-table"><thead><tr><th>Zeile</th><th>Nummer</th><th>Bezeichnung</th><th>Prüfung</th></tr></thead><tbody>
              {preview.rows.map((row) => <tr key={row.rowNumber} className={row.errors.length ? 'row-error' : ''}><td>{row.rowNumber}</td><td>{row.number || '–'}</td><td>{row.description || '–'}</td><td>{row.errors.join(' ') || 'OK'}</td></tr>)}
            </tbody></table></div>
            <div className="button-row">
              <button className="button button-secondary" type="button" onClick={() => setPreview(null)}>Abbrechen</button>
              <button className="button button-secondary" type="button" disabled={preview.errorCount > 0} onClick={() => void applyImport('merge')}>Zusammenführen</button>
              <button className="button" type="button" disabled={preview.errorCount > 0} onClick={() => void applyImport('replace')}>Stamm ersetzen</button>
            </div>
          </div>
        )}

        <div className="catalog-table-wrap">
          <table className="catalog-table"><thead><tr><th>Nummer</th><th>Bezeichnung</th><th /></tr></thead><tbody>
            {[...draft].sort((a, b) => a.sortOrder - b.sortOrder).map((entry) => <tr key={entry.id}>
              <td><input aria-label={`BKP-Nummer ${entry.number || 'neu'}`} value={entry.number} onChange={(event) => updateEntry(entry.id, { number: event.target.value })} /></td>
              <td><input aria-label={`BKP-Bezeichnung ${entry.number || 'neu'}`} value={entry.description} onChange={(event) => updateEntry(entry.id, { description: event.target.value })} /></td>
              <td><button className="icon-button danger-text" type="button" aria-label={`BKP ${entry.number || 'neu'} entfernen`} onClick={() => setDraft((current) => current.filter((item) => item.id !== entry.id))}>Entfernen</button></td>
            </tr>)}
          </tbody></table>
        </div>
        <div className="button-row modal-actions">
          <button className="button button-secondary" type="button" onClick={onClose}>Schliessen</button>
          <button className="button" type="button" onClick={() => void saveDraft()}>Änderungen speichern</button>
        </div>
      </section>
    </div>
  );
}
