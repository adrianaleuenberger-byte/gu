import { useCallback, useEffect, useRef, useState } from 'react';
import CostMatrix from './components/CostMatrix';
import CustomerBilling from './components/CustomerBilling';
import CatalogManager from './components/CatalogManager';
import { createEmptyProject } from './domain/projectFactory';
import type { BkpCatalogEntry, ProjectData } from './domain/models';
import { createProjectArchive, readProjectArchive, type ProjectAttachmentData } from './persistence/projectArchive';
import {
  chooseProjectSaveTarget,
  downloadProjectFile,
  FileAccessError,
  isNativeFileAccessSupported,
  openProjectFile,
  readProjectFile,
  saveProjectFile,
  type ProjectFileHandle,
} from './persistence/fileAccess';
import { listBkpCatalog } from './persistence/catalogStore';
import {
  getRecentProject,
  listRecentProjects,
  rememberProjectFile,
  removeRecentProject,
  type RecentProjectRecord,
} from './persistence/recentProjects';

function safeProjectFileName(name: string): string {
  const safe = name.trim().replace(/[\\/:*?"<>|]/g, '-').replace(/\s+/g, ' ');
  return `${safe || 'Neues Projekt'}.gu-projekt`;
}

function App() {
  const [catalog, setCatalog] = useState<BkpCatalogEntry[]>([]);
  const [recentProjects, setRecentProjects] = useState<RecentProjectRecord[]>([]);
  const [project, setProject] = useState<ProjectData | null>(null);
  const [attachments, setAttachments] = useState<ProjectAttachmentData[]>([]);
  const [fileHandle, setFileHandle] = useState<ProjectFileHandle | null>(null);
  const [fileFingerprint, setFileFingerprint] = useState<string | null>(null);
  const [fileName, setFileName] = useState('');
  const [dirty, setDirty] = useState(false);
  const [saveStatus, setSaveStatus] = useState('');
  const [error, setError] = useState('');
  const [showNewProject, setShowNewProject] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [showCatalog, setShowCatalog] = useState(false);
  const fallbackInput = useRef<HTMLInputElement>(null);

  const refreshRecent = useCallback(async () => {
    try {
      setRecentProjects(await listRecentProjects());
    } catch {
      setRecentProjects([]);
    }
  }, []);

  useEffect(() => {
    void listBkpCatalog().then(setCatalog).catch((reason: unknown) => {
      setError(reason instanceof Error ? reason.message : 'Der BKP-Stamm konnte nicht geladen werden.');
    });
    void refreshRecent();
  }, [refreshRecent]);

  const activateProject = async (
    loadedProject: ProjectData,
    loadedAttachments: ProjectAttachmentData[],
    selectedName: string,
    handle: ProjectFileHandle | null,
    fingerprint: string | null,
  ) => {
    setProject(loadedProject);
    setAttachments(loadedAttachments);
    setFileName(selectedName);
    setFileHandle(handle);
    setFileFingerprint(fingerprint);
    setDirty(false);
    setSaveStatus('Gespeichert');
    setError('');
    if (handle) {
      try {
        setRecentProjects(await rememberProjectFile(handle, loadedProject.id, loadedProject.name));
      } catch {
        setError('Projekt geöffnet. Die Liste der zuletzt geöffneten Dateien konnte nicht aktualisiert werden.');
      }
    }
  };

  const openFromPicker = async () => {
    setError('');
    if (!isNativeFileAccessSupported()) {
      fallbackInput.current?.click();
      return;
    }
    try {
      const selection = await openProjectFile();
      if (!selection) return;
      const loaded = await readProjectArchive(selection.file);
      await activateProject(loaded.project, loaded.attachments, selection.handle.name, selection.handle, selection.fingerprint);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Die Projektdatei konnte nicht geöffnet werden.');
    }
  };

  const openFallbackFile = async (file?: File) => {
    if (!file) return;
    try {
      const loaded = await readProjectArchive(file);
      await activateProject(loaded.project, loaded.attachments, file.name, null, null);
      setSaveStatus('Geöffnet · Speichern lädt eine aktualisierte Datei herunter');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Die Projektdatei konnte nicht geöffnet werden.');
    }
  };

  const openRecent = async (id: string) => {
    setError('');
    try {
      const entry = await getRecentProject(id);
      if (!entry) throw new FileAccessError('Der gespeicherte Dateiverweis ist nicht mehr vorhanden.');
      const selection = await readProjectFile(entry.handle);
      const loaded = await readProjectArchive(selection.file);
      await activateProject(loaded.project, loaded.attachments, entry.fileName, entry.handle, selection.fingerprint);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Das zuletzt geöffnete Projekt ist nicht erreichbar.');
    }
  };

  const createProject = () => {
    if (!newProjectName.trim()) {
      setError('Bitte einen Projektnamen eingeben.');
      return;
    }
    const nextProject = createEmptyProject(newProjectName, catalog);
    setProject(nextProject);
    setAttachments([]);
    setFileName(safeProjectFileName(nextProject.name));
    setFileHandle(null);
    setFileFingerprint(null);
    setDirty(true);
    setSaveStatus('Ungespeicherte Änderungen');
    setError('');
    setShowNewProject(false);
    setNewProjectName('');
  };

  const saveCurrentProject = async () => {
    if (!project) return;
    setError('');
    setSaveStatus('Speichern …');
    const nextProject = { ...project, updatedAt: new Date().toISOString() };
    try {
      const archive = await createProjectArchive(nextProject, attachments);
      if (fileHandle) {
        const fingerprint = await saveProjectFile(fileHandle, archive, fileFingerprint);
        setFileFingerprint(fingerprint);
      } else if (isNativeFileAccessSupported()) {
        const target = await chooseProjectSaveTarget(safeProjectFileName(nextProject.name));
        if (!target) {
          setSaveStatus('Speichern abgebrochen');
          return;
        }
        const fingerprint = await saveProjectFile(target, archive, null);
        setFileHandle(target);
        setFileFingerprint(fingerprint);
        setFileName(target.name);
        try {
          setRecentProjects(await rememberProjectFile(target, nextProject.id, nextProject.name));
        } catch {
          setError('Datei gespeichert, aber die Merkliste konnte nicht aktualisiert werden.');
        }
      } else {
        downloadProjectFile(archive, safeProjectFileName(nextProject.name));
      }
      setProject(nextProject);
      setDirty(false);
      setSaveStatus('Gespeichert');
    } catch (reason) {
      setSaveStatus('Speichern fehlgeschlagen');
      setError(reason instanceof Error ? reason.message : 'Die Projektdatei konnte nicht gespeichert werden.');
    }
  };

  const leaveProject = () => {
    if (dirty && !window.confirm('Es gibt ungespeicherte Änderungen. Projekt trotzdem schliessen?')) return;
    setProject(null);
    setAttachments([]);
    setFileHandle(null);
    setFileFingerprint(null);
    setDirty(false);
    setSaveStatus('');
    setError('');
  };

  const updateProject = (change: Partial<ProjectData>) => {
    setProject((current) => current ? { ...current, ...change } : current);
    setDirty(true);
    setSaveStatus('Ungespeicherte Änderungen');
  };

  const updateBkpItems = (bkpItems: ProjectData['bkpItems']) => updateProject({ bkpItems });

  const addMissingBkpRows = () => {
    if (!project) return;
    const existing = new Set(project.bkpItems.map((item) => item.bkpNumber));
    const missing = catalog.filter((entry) => !existing.has(entry.number));
    if (!missing.length) return;
    updateProject({
      catalogSnapshot: [...project.catalogSnapshot, ...missing],
      bkpItems: [...project.bkpItems, ...missing.map((entry) => ({
        bkpNumber: entry.number,
        description: entry.description,
        kvCents: null,
        offers: [],
        acceptedOfferId: null,
        invoices: [],
        settled: false,
        forceVisible: false,
      }))],
    });
  };

  const deleteRecent = async (id: string) => {
    try {
      await removeRecentProject(id);
      await refreshRecent();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Der Eintrag konnte nicht entfernt werden.');
    }
  };

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand-mark" aria-hidden="true">GU</div>
        <div><p className="eyebrow">Projektverwaltung</p><h1>GU Bauplanung</h1></div>
        {project ? (
          <div className="header-actions">
            <span className={`save-indicator ${dirty ? 'is-dirty' : ''}`}><span className="status-dot" />{saveStatus || 'Lokale Datei'}</span>
            <button className="button" type="button" onClick={() => void saveCurrentProject()}>Speichern</button>
            <button className="button button-secondary" type="button" onClick={leaveProject}>Zur Übersicht</button>
          </div>
        ) : <span className="local-badge"><span className="status-dot" />Lokale Projektdateien</span>}
      </header>

      {error && <div className="error-banner" role="alert">{error}<button type="button" onClick={() => setError('')} aria-label="Meldung schliessen">✕</button></div>}
      <input ref={fallbackInput} className="visually-hidden" type="file" accept=".gu-projekt,application/zip" onChange={(event) => { void openFallbackFile(event.target.files?.[0]); event.currentTarget.value = ''; }} />

      {!project ? (
        <>
          <section className="welcome-card dashboard-hero"><div className="welcome-copy">
            <p className="eyebrow">Bauprojekte im Überblick</p><h2>Planen. Überwachen. Abrechnen.</h2>
            <p className="intro-copy">Projektdaten und PDFs bleiben in lokalen Projektdateien auf deinem Gerät oder geteilten Laufwerk. Es werden keine Projektdaten in die Cloud hochgeladen.</p>
            <div className="button-row hero-actions"><button className="button" type="button" onClick={() => void openFromPicker()}>Projekt öffnen</button><button className="button button-secondary" type="button" onClick={() => setShowNewProject(true)}>Neues Projekt</button><button className="button button-quiet" type="button" onClick={() => setShowCatalog(true)}>BKP-Stamm</button></div>
          </div></section>

          <section className="panel recent-panel" aria-labelledby="recent-heading">
            <div className="panel-heading"><div><p className="eyebrow">Schnellzugriff</p><h2 id="recent-heading">Zuletzt geöffnet</h2></div><span className="muted">Maximal 5 · nur in diesem Browser</span></div>
            {recentProjects.length ? <div className="recent-list">{recentProjects.map((entry) => (
              <article className="recent-item" key={entry.id}>
                <div className="recent-file-icon" aria-hidden="true">GU</div><div className="recent-info"><strong>{entry.projectName}</strong><span>{entry.fileName}</span></div>
                <time>{new Intl.DateTimeFormat('de-CH', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(entry.lastOpenedAt))}</time>
                <button className="button button-small" type="button" onClick={() => void openRecent(entry.id)}>Öffnen</button>
                <button className="icon-button" type="button" aria-label={`${entry.projectName} aus der Merkliste entfernen`} onClick={() => void deleteRecent(entry.id)}>✕</button>
              </article>
            ))}</div> : <div className="empty-inline"><strong>Noch keine Projekte geöffnet.</strong><span>Öffne eine Projektdatei; sie erscheint danach hier als Schnellzugriff.</span></div>}
          </section>
          <footer className="app-footer"><span>GU Bauplanung</span><span>Lokale Datenhaltung · keine Anmeldung</span></footer>
        </>
      ) : (
        <>
          <section className="project-header panel">
            <div className="project-heading-row"><div><p className="eyebrow">Aktives Projekt · {fileName}</p><h2>{project.name}</h2></div><span className="local-badge"><span className="status-dot" />Daten lokal</span></div>
            <div className="project-meta-grid">
              <label>Projektname<input value={project.name} onChange={(event) => updateProject({ name: event.target.value })} /></label>
              <label>Projekt-Nr.<input value={project.projectNumber ?? ''} onChange={(event) => updateProject({ projectNumber: event.target.value })} /></label>
              <label>Kunde<input value={project.customer ?? ''} onChange={(event) => updateProject({ customer: event.target.value })} /></label>
              <label>Objektadresse<input value={project.address ?? ''} onChange={(event) => updateProject({ address: event.target.value })} /></label>
            </div>
            <label className="notes-field">Notizen<textarea rows={2} value={project.notes ?? ''} onChange={(event) => updateProject({ notes: event.target.value })} /></label>
          </section>

          <div className="section-actions"><div><p className="eyebrow">Projektkosten</p><p className="muted">Alle Beträge werden inklusive MWST erfasst.</p></div><button className="button button-secondary" type="button" onClick={addMissingBkpRows}>BKP aus Stamm ergänzen</button></div>
          <CostMatrix items={project.bkpItems} onChange={updateBkpItems} />
          <CustomerBilling contractCents={project.customerContractCents} invoices={project.customerInvoices} onChange={(customerContractCents, customerInvoices) => updateProject({ customerContractCents, customerInvoices })} />
          <footer className="app-footer"><span>{fileName}</span><span>{dirty ? 'Ungespeicherte Änderungen' : 'Gespeichert · lokale Datei'}</span></footer>
        </>
      )}

      {showNewProject && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowNewProject(false); }}><form className="modal small-modal" role="dialog" aria-modal="true" aria-labelledby="new-project-title" onSubmit={(event) => { event.preventDefault(); createProject(); }}>
        <div className="modal-heading"><div><p className="eyebrow">Projektstart</p><h2 id="new-project-title">Neues Projekt</h2></div><button className="icon-button" type="button" aria-label="Schliessen" onClick={() => setShowNewProject(false)}>✕</button></div>
        <label>Projektname<input autoFocus value={newProjectName} onChange={(event) => setNewProjectName(event.target.value)} placeholder="z.B. Neubau Musterhaus" /></label>
        <p className="muted small">Das Projekt wird erst beim Speichern als lokale Datei angelegt.</p>
        <div className="button-row modal-actions"><button className="button button-secondary" type="button" onClick={() => setShowNewProject(false)}>Abbrechen</button><button className="button" type="submit">Projekt erstellen</button></div>
      </form></div>}

      <CatalogManager open={showCatalog} entries={catalog} onClose={() => setShowCatalog(false)} onCatalogChange={setCatalog} />
    </main>
  );
}

export default App;
