import { describe, expect, it } from 'vitest';
import JSZip from 'jszip';
import { createPdfBundle } from '../persistence/pdfBundle';
import type { ProjectAttachmentData } from '../persistence/projectArchive';

const bytes = new TextEncoder().encode('%PDF-1.7\nTest');

const attachment = (id: string, fileName: string, bkpNumber?: string): ProjectAttachmentData => ({
  id,
  fileName,
  mediaType: 'application/pdf',
  bytes,
  ...(bkpNumber ? { bkpNumber } : {}),
});

describe('PDF-Sammelarchiv', () => {
  it('ordnet PDFs nach BKP/Projekt und löst Namenskollisionen auf', async () => {
    const blob = await createPdfBundle([
      attachment('a', 'Offerte.pdf', '211'),
      attachment('b', 'Offerte.pdf', '211'),
      attachment('c', 'Plan.pdf'),
    ]);
    const zip = await JSZip.loadAsync(blob);

    expect(zip.file('BKP_211/Offerte.pdf')).toBeTruthy();
    expect(zip.file('BKP_211/Offerte_2.pdf')).toBeTruthy();
    expect(zip.file('Projekt/Plan.pdf')).toBeTruthy();
  });
});
