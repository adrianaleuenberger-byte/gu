export interface WritableProjectFile {
  write(data: Blob): Promise<void>;
  close(): Promise<void>;
  abort?: () => Promise<void>;
}

export interface ProjectFileHandle {
  readonly name: string;
  getFile(): Promise<File>;
  createWritable(): Promise<WritableProjectFile>;
  isSameEntry?: (other: ProjectFileHandle) => Promise<boolean>;
  queryPermission?: (options: { mode: 'read' | 'readwrite' }) => Promise<PermissionState>;
  requestPermission?: (options: { mode: 'read' | 'readwrite' }) => Promise<PermissionState>;
}

interface PickerType {
  description: string;
  accept: Record<string, string[]>;
}

interface FilePickerWindow extends Window {
  showOpenFilePicker?: (options?: {
    multiple?: boolean;
    types?: PickerType[];
    excludeAcceptAllOption?: boolean;
  }) => Promise<ProjectFileHandle[]>;
  showSaveFilePicker?: (options?: {
    suggestedName?: string;
    types?: PickerType[];
    excludeAcceptAllOption?: boolean;
  }) => Promise<ProjectFileHandle>;
}

export interface OpenProjectSelection {
  handle: ProjectFileHandle;
  file: File;
  fingerprint: string;
}

export class FileAccessError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'FileAccessError';
  }
}

export class ProjectFileConflictError extends FileAccessError {
  constructor() {
    super('Die Projektdatei wurde seit dem Öffnen verändert. Bitte erneut öffnen, bevor du speicherst.');
    this.name = 'ProjectFileConflictError';
  }
}

const projectFileType: PickerType = {
  description: 'GU-Projektdatei',
  accept: { 'application/zip': ['.gu-projekt'] },
};

function pickerWindow(): FilePickerWindow | null {
  return typeof window === 'undefined' ? null : (window as FilePickerWindow);
}

function isAbortError(error: unknown): boolean {
  return typeof DOMException !== 'undefined' && error instanceof DOMException && error.name === 'AbortError';
}

function describeBrowserError(error: unknown): string {
  if (error && typeof error === 'object' && 'name' in error && 'message' in error) {
    const name = String(error.name);
    const message = String(error.message);
    return message ? `${name}: ${message}` : name;
  }
  return String(error);
}

export function isNativeFileAccessSupported(): boolean {
  const currentWindow = pickerWindow();
  return Boolean(currentWindow?.showOpenFilePicker && currentWindow.showSaveFilePicker);
}

export async function ensureFilePermission(
  handle: ProjectFileHandle,
  mode: 'read' | 'readwrite' = 'readwrite',
): Promise<void> {
  if (!handle.queryPermission) return;
  let permission = await handle.queryPermission({ mode });
  if (permission !== 'granted' && handle.requestPermission) {
    permission = await handle.requestPermission({ mode });
  }
  if (permission !== 'granted') {
    throw new FileAccessError('Der Zugriff auf diese Datei wurde nicht freigegeben.');
  }
}

export async function fingerprintFile(file: File): Promise<string> {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) {
    throw new FileAccessError('Für die sichere Konfliktprüfung ist ein sicherer HTTPS-Browser erforderlich.');
  }
  const digest = await subtle.digest('SHA-256', await file.arrayBuffer());
  const hash = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
  return `${file.size}:${file.lastModified}:${hash}`;
}

export function assertProjectFileUnchanged(expected: string, actual: string): void {
  if (expected !== actual) throw new ProjectFileConflictError();
}

export async function openProjectFile(): Promise<OpenProjectSelection | null> {
  const currentWindow = pickerWindow();
  if (!currentWindow?.showOpenFilePicker) {
    throw new FileAccessError('Die Dateiauswahl wird von diesem Browser nicht unterstützt.');
  }

  try {
    const [handle] = await currentWindow.showOpenFilePicker({
      multiple: false,
      types: [projectFileType],
      excludeAcceptAllOption: true,
    });
    if (!handle) return null;
    await ensureFilePermission(handle, 'readwrite');
    const file = await handle.getFile();
    return { handle, file, fingerprint: await fingerprintFile(file) };
  } catch (error) {
    if (isAbortError(error)) return null;
    if (error instanceof FileAccessError) throw error;
    throw new FileAccessError('Die Projektdatei konnte nicht geöffnet werden.', { cause: error });
  }
}

export async function chooseProjectSaveTarget(
  suggestedName = 'Neues Projekt.gu-projekt',
): Promise<ProjectFileHandle | null> {
  const currentWindow = pickerWindow();
  if (!currentWindow?.showSaveFilePicker) {
    throw new FileAccessError('Das Speichern über die Dateiauswahl wird von diesem Browser nicht unterstützt.');
  }

  try {
    // Keep the options minimal: the suggested name already includes the project extension.
    // The browser can show its normal Save As dialog, including existing files.
    return await currentWindow.showSaveFilePicker({ suggestedName });
  } catch (error) {
    if (isAbortError(error)) return null;
    throw new FileAccessError(
      `Es konnte kein Speicherort ausgewählt werden. Browser-Fehler: ${describeBrowserError(error)}`,
      { cause: error },
    );
  }
}

export async function readProjectFile(handle: ProjectFileHandle): Promise<OpenProjectSelection> {
  await ensureFilePermission(handle, 'readwrite');
  try {
    const file = await handle.getFile();
    return { handle, file, fingerprint: await fingerprintFile(file) };
  } catch (error) {
    if (error instanceof FileAccessError) throw error;
    throw new FileAccessError('Die Projektdatei ist nicht mehr erreichbar.', { cause: error });
  }
}

export async function saveProjectFile(
  handle: ProjectFileHandle,
  archive: Blob,
  expectedFingerprint: string | null,
): Promise<string> {
  await ensureFilePermission(handle, 'readwrite');

  if (expectedFingerprint !== null) {
    const currentFile = await handle.getFile();
    const actualFingerprint = await fingerprintFile(currentFile);
    assertProjectFileUnchanged(expectedFingerprint, actualFingerprint);
  }

  let writable: WritableProjectFile | undefined;
  try {
    writable = await handle.createWritable();
    await writable.write(archive);
    await writable.close();
    return await fingerprintFile(await handle.getFile());
  } catch (error) {
    try {
      await writable?.abort?.();
    } catch {
      // Keep the original write error; the handle may already have closed.
    }
    if (error instanceof FileAccessError) throw error;
    throw new FileAccessError('Die Projektdatei konnte nicht gespeichert werden.', { cause: error });
  }
}

export function downloadProjectFile(archive: Blob, fileName: string): void {
  const objectUrl = URL.createObjectURL(archive);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = fileName.toLowerCase().endsWith('.gu-projekt') ? fileName : `${fileName}.gu-projekt`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}
