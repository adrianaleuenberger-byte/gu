import JSZip from 'jszip';
import type { ProjectData } from '../domain/models';

const MANIFEST_PATH = 'manifest.json';
const ATTACHMENTS_PATH = 'attachments/';
const FORMAT_NAME = 'gu-projekt';
const FORMAT_VERSION = 1;

interface ArchiveAttachmentMetadata {
  id: string;
  fileName: string;
  bkpNumber?: string;
  path: string;
}

interface ProjectManifest {
  format: typeof FORMAT_NAME;
  formatVersion: typeof FORMAT_VERSION;
  project: ProjectData;
  attachments: ArchiveAttachmentMetadata[];
}

export interface ProjectAttachmentInput {
  id: string;
  fileName: string;
  bkpNumber?: string;
  mediaType: string;
  bytes: Uint8Array;
}

export interface ProjectAttachmentData {
  id: string;
  fileName: string;
  bkpNumber?: string;
  mediaType: 'application/pdf';
  bytes: Uint8Array;
}

export interface LoadedProjectArchive {
  project: ProjectData;
  attachments: ProjectAttachmentData[];
}

export class ProjectArchiveError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'ProjectArchiveError';
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValidProject(value: unknown): value is ProjectData {
  if (!isRecord(value)) return false;
  return (
    value.schemaVersion === 1 &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    Array.isArray(value.catalogSnapshot) &&
    Array.isArray(value.bkpItems) &&
    Array.isArray(value.customerInvoices)
  );
}

function hasPdfHeader(bytes: Uint8Array): boolean {
  const header = new TextDecoder().decode(bytes.slice(0, 1024));
  return header.includes('%PDF-');
}

function safePdfName(fileName: string): string {
  const basename = fileName.split(/[\\/]/).pop()?.trim() || 'Anhang.pdf';
  const withoutControlCharacters = basename.replace(/[\u0000-\u001f]/g, '');
  return withoutControlCharacters.toLocaleLowerCase('de-CH').endsWith('.pdf')
    ? withoutControlCharacters
    : `${withoutControlCharacters}.pdf`;
}

function validateInputAttachments(attachments: readonly ProjectAttachmentInput[]): void {
  const ids = new Set<string>();
  for (const attachment of attachments) {
    if (!attachment.id || ids.has(attachment.id)) {
      throw new ProjectArchiveError('Jeder PDF-Anhang braucht eine eindeutige Kennung.');
    }
    ids.add(attachment.id);
    if (attachment.mediaType.toLocaleLowerCase('en-US') !== 'application/pdf') {
      throw new ProjectArchiveError(`«${attachment.fileName}» ist keine PDF-Datei.`);
    }
    if (!hasPdfHeader(attachment.bytes)) {
      throw new ProjectArchiveError(`Die PDF-Datei «${attachment.fileName}» ist ungültig.`);
    }
  }
}

export async function createProjectArchive(
  project: ProjectData,
  attachments: readonly ProjectAttachmentInput[] = [],
): Promise<Blob> {
  if (!isValidProject(project)) {
    throw new ProjectArchiveError('Die Projektdaten sind unvollständig oder ungültig.');
  }
  validateInputAttachments(attachments);

  const zip = new JSZip();
  const metadata: ArchiveAttachmentMetadata[] = attachments.map((attachment, index) => {
    const path = `${ATTACHMENTS_PATH}${String(index + 1).padStart(4, '0')}.pdf`;
    zip.file(path, attachment.bytes);
    return {
      id: attachment.id,
      fileName: safePdfName(attachment.fileName),
      ...(attachment.bkpNumber ? { bkpNumber: attachment.bkpNumber } : {}),
      path,
    };
  });

  const manifest: ProjectManifest = {
    format: FORMAT_NAME,
    formatVersion: FORMAT_VERSION,
    project,
    attachments: metadata,
  };
  zip.file(MANIFEST_PATH, JSON.stringify(manifest, null, 2));

  try {
    return await zip.generateAsync({ type: 'blob', mimeType: 'application/zip' });
  } catch (error) {
    throw new ProjectArchiveError('Die Projektdatei konnte nicht erstellt werden.', { cause: error });
  }
}

export async function readProjectArchive(source: Blob | ArrayBuffer | Uint8Array): Promise<LoadedProjectArchive> {
  let zip: JSZip;
  try {
    zip = await JSZip.loadAsync(source);
  } catch (error) {
    throw new ProjectArchiveError('Die Datei ist kein gültiges GU-Projektarchiv.', { cause: error });
  }

  const manifestFile = zip.file(MANIFEST_PATH);
  if (!manifestFile) {
    throw new ProjectArchiveError('Im Projektarchiv fehlt das Manifest.');
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(await manifestFile.async('string')) as unknown;
  } catch (error) {
    throw new ProjectArchiveError('Das Projektmanifest ist beschädigt.', { cause: error });
  }

  if (!isRecord(parsed) || parsed.format !== FORMAT_NAME) {
    throw new ProjectArchiveError('Die Datei ist kein unterstütztes GU-Projekt.');
  }
  if (parsed.formatVersion !== FORMAT_VERSION) {
    throw new ProjectArchiveError('Diese Version des Projektformats wird nicht unterstützt.');
  }
  if (!isValidProject(parsed.project)) {
    throw new ProjectArchiveError('Die Projektdaten im Archiv sind unvollständig oder ungültig.');
  }
  if (!Array.isArray(parsed.attachments)) {
    throw new ProjectArchiveError('Die Anhangsliste im Projektarchiv ist ungültig.');
  }

  const attachments: ProjectAttachmentData[] = [];
  const ids = new Set<string>();
  for (const entry of parsed.attachments) {
    if (
      !isRecord(entry) ||
      typeof entry.id !== 'string' ||
      typeof entry.fileName !== 'string' ||
      typeof entry.path !== 'string' ||
      !/^attachments\/\d{4,}\.pdf$/.test(entry.path)
    ) {
      throw new ProjectArchiveError('Ein PDF-Anhang im Projektarchiv ist fehlerhaft beschrieben.');
    }
    if (ids.has(entry.id)) {
      throw new ProjectArchiveError('Das Projektarchiv enthält doppelte Anhang-Kennungen.');
    }
    ids.add(entry.id);

    const attachmentFile = zip.file(entry.path);
    if (!attachmentFile) {
      throw new ProjectArchiveError(`Der Anhang «${entry.fileName}» fehlt im Projektarchiv.`);
    }
    const bytes = await attachmentFile.async('uint8array');
    if (!hasPdfHeader(bytes)) {
      throw new ProjectArchiveError(`Der Anhang «${entry.fileName}» ist keine gültige PDF-Datei.`);
    }

    attachments.push({
      id: entry.id,
      fileName: safePdfName(entry.fileName),
      ...(typeof entry.bkpNumber === 'string' ? { bkpNumber: entry.bkpNumber } : {}),
      mediaType: 'application/pdf',
      bytes,
    });
  }

  return { project: parsed.project, attachments };
}
