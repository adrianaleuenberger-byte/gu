import { describe, expect, it } from 'vitest';
import JSZip from 'jszip';
import { createProjectArchive, ProjectArchiveError, readProjectArchive } from './projectArchive';
import type { ProjectData } from '../domain/models';

const project: ProjectData = {
  schemaVersion: 1,
  id: 'project-1',
  name: 'Umbau Musterhaus',
  projectNumber: 'GU-26-001',
  createdAt: '2026-01-01T10:00:00.000Z',
  updatedAt: '2026-01-02T10:00:00.000Z',
  catalogSnapshot: [],
  bkpItems: [],
  customerContractCents: null,
  customerInvoices: [],
};

const pdfBytes = new TextEncoder().encode('%PDF-1.7\nMock PDF payload\n%%EOF');

describe('GU-Projektarchiv', () => {
  it('erstellt und liest Projektmanifest sowie PDF-Anhänge verlustfrei', async () => {
    const blob = await createProjectArchive(project, [
      {
        id: 'attachment-1',
        fileName: 'Offerte Baumeister.pdf',
        bkpNumber: '211',
        mediaType: 'application/pdf',
        bytes: pdfBytes,
      },
    ]);

    const loaded = await readProjectArchive(blob);
    expect(loaded.project).toEqual(project);
    expect(loaded.attachments).toHaveLength(1);
    expect(loaded.attachments[0]?.fileName).toBe('Offerte Baumeister.pdf');
    expect(loaded.attachments[0]?.bkpNumber).toBe('211');
    expect(Array.from(loaded.attachments[0]?.bytes ?? [])).toEqual(Array.from(pdfBytes));
  });

  it('akzeptiert ein gültiges Projekt ohne Anhänge', async () => {
    const loaded = await readProjectArchive(await createProjectArchive(project));
    expect(loaded.project.name).toBe('Umbau Musterhaus');
    expect(loaded.attachments).toEqual([]);
  });

  it('weist ungültige PDF-Dateien beim Erstellen ab', async () => {
    await expect(
      createProjectArchive(project, [
        {
          id: 'bad',
          fileName: 'not-pdf.pdf',
          mediaType: 'application/pdf',
          bytes: new TextEncoder().encode('kein PDF'),
        },
      ]),
    ).rejects.toBeInstanceOf(ProjectArchiveError);
  });

  it('weist eine unbekannte Archivversion ab', async () => {
    const zip = new JSZip();
    zip.file('manifest.json', JSON.stringify({
      format: 'gu-projekt',
      formatVersion: 99,
      project,
      attachments: [],
    }));
    const blob = await zip.generateAsync({ type: 'blob' });

    await expect(readProjectArchive(blob)).rejects.toThrow(/nicht unterstützt/);
  });

  it('weist einen fehlenden PDF-Anhang ab, ohne Projektdaten teilweise zu laden', async () => {
    const zip = new JSZip();
    zip.file('manifest.json', JSON.stringify({
      format: 'gu-projekt',
      formatVersion: 1,
      project,
      attachments: [{ id: 'missing', fileName: 'Fehlt.pdf', path: 'attachments/0001.pdf' }],
    }));
    const blob = await zip.generateAsync({ type: 'blob' });

    await expect(readProjectArchive(blob)).rejects.toThrow(/fehlt im Projektarchiv/);
  });
});
