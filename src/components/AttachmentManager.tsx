import { useState } from 'react';
import JSZip from 'jszip';
import type { ProjectBkp } from '../domain/models';
import type { ProjectAttachmentData } from '../persistence/projectArchive';

interface AttachmentManagerProps {
  bkpItems: ProjectBkp[];
  attachments: ProjectAttachmentData[];
  onChange: (attachments: ProjectAttachmentData[]) => void;
  onError: (message: string) => void;
}

function createId(): string {
  return globalThis.crypto?.randomUUID?.() ?? `pdf-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function hasPdfHeader(bytes: Uint8Array): boolean {
  return new TextDecoder().decode(bytes.slice(0, 1024)).includes('%PDF-');
}

function safePathPart(value: string): string {
  return value.trim().replace(/[\\/:*?"<>|]/g, '_').replace(/\s+/g, '_') || 'Anhang';
}

function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function createPdfBundle(attachments: readonly ProjectAttachmentData[]): Promise<Blob> {
  const zip = new JSZip();
  const usedPaths = new Set<string>();
  for (const attachment of attachments) {
    const group = attachment.bkpNumber ? `BKP_${safePathPart(attachment.bkpNumber)}` : 'Projekt';
    const baseName = safePathPart(attachment.fileName.replace(/\.pdf$/i, ''));
    let path = `${group}/${baseName}.pdf`;
    let index = 2;
    while (usedPaths.has(path)) path = `${group}/${baseName}_${index++}.pdf`;
    usedPaths.add(path);
    zip.file(path, attachment.bytes);
  }
  return zip.generateAsync({ type: 'blob', mimeType: 'application/zip' });
}

export default function AttachmentManager({ bkpItems, attachments, onChange, onError }: AttachmentManagerProps) {
  const [targetBkp, setTargetBkp] = useState('');

  const addFiles = async (files: FileList | null, bkpNumber?: string) => {
    if (!files?.length) return;
    try {
      const added: ProjectAttachmentData[] = [];
      for (const file of Array.from(files)) {
        const bytes = new Uint8Array(await file.arrayBuffer());
        if (file.type && file.type !== 'application/pdf') throw new Error(`«${file.name}» ist keine PDF-Datei.`);
        if (!hasPdfHeader(bytes)) throw new Error(`«${file.name}» scheint keine gültige PDF-Datei zu sein.`);
        added.push({ id: createId(), fileName: file.name, mediaType: 'application/pdf', bytes, ...(bkpNumber ? { bkpNumber } : {}) });
      }
      onChange([...attachments, ...added]);
      onError('');
    } catch (error) {
      onError(error instanceof Error ? error.message : 'PDF konnte nicht hinzugefügt werden.');
    }
  };

  const openPdf = (attachment: ProjectAttachmentData) => {
    const url = URL.createObjectURL(new Blob([attachment.bytes], { type: 'application/pdf' }));
    const opened = window.open(url, '_blank');
    if (!opened) onError('Das PDF-Fenster wurde blockiert. Erlaube Pop-ups für diese Anwendung.');
    else opened.opener = null;
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
  };

  const downloadAll = async () => {
    if (!attachments.length) return;
    try { downloadBlob(await createPdfBundle(attachments), 'Projekt-PDFs.zip'); }
    catch { onError('Die PDF-Sammeldatei konnte nicht erstellt werden.'); }
  };

  const removeAttachment = (id: string) => {
    if (window.confirm('PDF-Anhang aus dem Projekt entfernen?')) onChange(attachments.filter((attachment) => attachment.id !== id));
  };

  const renderAttachmentList = (list: ProjectAttachmentData[]) => list.length ? (
    <ul className="attachment-list">{list.map((attachment) => <li key={attachment.id}>
      <span className="pdf-chip" aria-hidden="true">PDF</span><span className="attachment-name" title={attachment.fileName}>{attachment.fileName}</span>
      <button className="button button-small button-secondary" type="button" onClick={() => openPdf(attachment)}>Öffnen</button>
      <button className="icon-button danger-text" type="button" aria-label={`${attachment.fileName} entfernen`} onClick={() => removeAttachment(attachment.id)}>Entfernen</button>
    </li>)}</ul>
  ) : <p className="muted small">Keine PDFs abgelegt.</p>;

  const projectAttachments = attachments.filter((attachment) => !attachment.bkpNumber);
  return (
    <section className="panel attachments-panel" aria-labelledby="attachments-heading">
      <div className="panel-heading"><div><p className="eyebrow">Projektunterlagen</p><h2 id="attachments-heading">PDF-Anhänge</h2></div><button className="button button-secondary" type="button" disabled={!attachments.length} onClick={() => void downloadAll()}>Alle PDFs als ZIP herunterladen</button></div>
      <div className="attachment-toolbar"><label className="visually-label">BKP für Anhang<select value={targetBkp} onChange={(event) => setTargetBkp(event.target.value)}><option value="">BKP auswählen …</option>{[...bkpItems].sort((a, b) => a.bkpNumber.localeCompare(b.bkpNumber, 'de-CH', { numeric: true })).map((item) => <option key={item.bkpNumber} value={item.bkpNumber}>{item.bkpNumber} · {item.description}</option>)}</select></label><label className={`button button-small button-secondary file-pick-label ${!targetBkp ? 'disabled-label' : ''}`}>+ PDF an BKP anhängen<input className="visually-hidden" type="file" accept="application/pdf,.pdf" multiple disabled={!targetBkp} onChange={(event) => { void addFiles(event.target.files, targetBkp); event.currentTarget.value = ''; }} /></label></div>
      <div className="attachment-group project-attachment-group"><div className="attachment-group-heading"><strong>Projektweite Dokumente</strong><label className="button button-small button-secondary file-pick-label">+ PDF hinzufügen<input className="visually-hidden" type="file" accept="application/pdf,.pdf" multiple onChange={(event) => { void addFiles(event.target.files); event.currentTarget.value = ''; }} /></label></div>{renderAttachmentList(projectAttachments)}</div>
      {bkpItems.filter((item) => attachments.some((attachment) => attachment.bkpNumber === item.bkpNumber) || item.forceVisible).map((item) => {
        const itemAttachments = attachments.filter((attachment) => attachment.bkpNumber === item.bkpNumber);
        return <div className="attachment-group" key={item.bkpNumber}><div className="attachment-group-heading"><strong>BKP {item.bkpNumber} · {item.description}</strong><label className="button button-small button-secondary file-pick-label">+ PDF hinzufügen<input className="visually-hidden" type="file" accept="application/pdf,.pdf" multiple onChange={(event) => { void addFiles(event.target.files, item.bkpNumber); event.currentTarget.value = ''; }} /></label></div>{renderAttachmentList(itemAttachments)}</div>;
      })}
      <p className="muted small">PDFs werden beim Speichern in der lokalen Projektdatei mitgeführt.</p>
    </section>
  );
}
