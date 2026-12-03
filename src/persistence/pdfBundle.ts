import JSZip from 'jszip';
import type { ProjectAttachmentData } from './projectArchive';

function safePathPart(value: string): string {
  return value.trim().replace(/[\\/:*?"<>|]/g, '_').replace(/\s+/g, '_') || 'Anhang';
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
