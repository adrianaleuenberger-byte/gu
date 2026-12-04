import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import App from './App';

const mocks = vi.hoisted(() => ({
  order: [] as string[],
  isNativeFileAccessSupported: vi.fn(() => true),
  chooseProjectSaveTarget: vi.fn(async () => ({ name: 'Demo.gu-projekt' })),
  downloadProjectFile: vi.fn(),
  saveProjectFile: vi.fn(async () => 'saved-fingerprint'),
  createProjectArchive: vi.fn(async () => new Blob(['archive'])),
  listBkpCatalog: vi.fn(async () => []),
  listRecentProjects: vi.fn(async () => []),
  rememberProjectFile: vi.fn(async () => []),
  getRecentProject: vi.fn(async () => null),
  removeRecentProject: vi.fn(async () => undefined),
}));

vi.mock('./persistence/projectArchive', () => ({
  createProjectArchive: mocks.createProjectArchive,
  readProjectArchive: vi.fn(),
}));

vi.mock('./persistence/fileAccess', () => ({
  chooseProjectSaveTarget: mocks.chooseProjectSaveTarget,
  downloadProjectFile: mocks.downloadProjectFile,
  FileAccessError: class FileAccessError extends Error {},
  isNativeFileAccessSupported: mocks.isNativeFileAccessSupported,
  openProjectFile: vi.fn(),
  readProjectFile: vi.fn(),
  saveProjectFile: mocks.saveProjectFile,
}));

vi.mock('./persistence/catalogStore', () => ({
  listBkpCatalog: mocks.listBkpCatalog,
}));

vi.mock('./persistence/recentProjects', () => ({
  getRecentProject: mocks.getRecentProject,
  listRecentProjects: mocks.listRecentProjects,
  rememberProjectFile: mocks.rememberProjectFile,
  removeRecentProject: mocks.removeRecentProject,
}));

function startNewProject() {
  fireEvent.click(screen.getByRole('button', { name: 'Neues Projekt' }));
  const dialog = screen.getByRole('dialog');
  fireEvent.change(within(dialog).getByLabelText('Projektname'), { target: { value: 'Demo' } });
  fireEvent.click(within(dialog).getByRole('button', { name: 'Projekt erstellen' }));
}

describe('Speichern eines neuen Projekts', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.order.length = 0;
    mocks.isNativeFileAccessSupported.mockReturnValue(true);
    mocks.chooseProjectSaveTarget.mockImplementation(async () => {
      mocks.order.push('picker');
      return { name: 'Demo.gu-projekt' };
    });
    mocks.createProjectArchive.mockImplementation(async () => {
      mocks.order.push('archive');
      return new Blob(['archive']);
    });
    mocks.saveProjectFile.mockResolvedValue('saved-fingerprint');
    mocks.listBkpCatalog.mockResolvedValue([]);
    mocks.listRecentProjects.mockResolvedValue([]);
    mocks.rememberProjectFile.mockResolvedValue([]);
  });

  it('öffnet die Speicherortauswahl vor der Archiv-Erstellung und nutzt das Ziel bei Folgespeicherungen', async () => {
    render(<App />);
    startNewProject();

    fireEvent.click(screen.getByRole('button', { name: 'Speichern' }));
    await waitFor(() => expect(mocks.saveProjectFile).toHaveBeenCalledTimes(1));
    fireEvent.click(screen.getByRole('button', { name: 'Speichern' }));
    await waitFor(() => expect(mocks.saveProjectFile).toHaveBeenCalledTimes(2));

    expect(mocks.order).toEqual(['picker', 'archive', 'archive']);
    expect(mocks.chooseProjectSaveTarget).toHaveBeenCalledTimes(1);
  });

  it('behandelt einen Picker-Abbruch ohne Download und behält ungespeicherte Änderungen', async () => {
    mocks.chooseProjectSaveTarget.mockResolvedValue(null as never);
    render(<App />);
    startNewProject();

    fireEvent.click(screen.getByRole('button', { name: 'Speichern' }));

    await waitFor(() => expect(screen.getByText('Speichern abgebrochen')).toBeTruthy());
    expect(mocks.createProjectArchive).not.toHaveBeenCalled();
    expect(mocks.saveProjectFile).not.toHaveBeenCalled();
    expect(mocks.downloadProjectFile).not.toHaveBeenCalled();
    expect(screen.getAllByText('Ungespeicherte Änderungen').length).toBeGreaterThan(0);
  });

  it('zeigt Picker-Fehler an, startet keinen Download und erhält die Änderungen', async () => {
    mocks.chooseProjectSaveTarget.mockRejectedValue(new Error('Dialogfehler'));
    render(<App />);
    startNewProject();

    fireEvent.click(screen.getByRole('button', { name: 'Speichern' }));

    await waitFor(() => expect(screen.getByRole('alert').textContent).toContain('Dialogfehler'));
    expect(mocks.createProjectArchive).not.toHaveBeenCalled();
    expect(mocks.downloadProjectFile).not.toHaveBeenCalled();
    expect(screen.getAllByText('Ungespeicherte Änderungen').length).toBeGreaterThan(0);
  });

  it('behält das ausgewählte Ziel nach einem Schreibfehler für den erneuten Versuch', async () => {
    mocks.saveProjectFile
      .mockRejectedValueOnce(new Error('Schreibfehler'))
      .mockResolvedValue('saved-fingerprint');
    render(<App />);
    startNewProject();

    fireEvent.click(screen.getByRole('button', { name: 'Speichern' }));
    await waitFor(() => expect(screen.getByRole('alert').textContent).toContain('Schreibfehler'));

    fireEvent.click(screen.getByRole('button', { name: 'Speichern' }));
    await waitFor(() => expect(mocks.saveProjectFile).toHaveBeenCalledTimes(2));

    expect(mocks.chooseProjectSaveTarget).toHaveBeenCalledTimes(1);
    expect(mocks.saveProjectFile.mock.calls[0][0]).toBe(mocks.saveProjectFile.mock.calls[1][0]);
  });
});
