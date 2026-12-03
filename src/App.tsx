function App() {
  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand-mark" aria-hidden="true">
          GU
        </div>
        <div>
          <p className="eyebrow">Projektverwaltung</p>
          <h1>GU Bauplanung</h1>
        </div>
        <span className="local-badge">
          <span className="status-dot" />
          Lokale Projektdateien
        </span>
      </header>

      <section className="welcome-card" aria-labelledby="welcome-title">
        <div className="welcome-copy">
          <p className="eyebrow">Bauprojekte im Überblick</p>
          <h2 id="welcome-title">Planen. Überwachen. Abrechnen.</h2>
          <p className="intro-copy">
            Die Projektverwaltung wird hier aufgebaut. Projektdaten bleiben in
            lokalen Projektdateien und werden nicht in die Cloud hochgeladen.
          </p>
        </div>
        <div className="empty-state" role="status">
          <div className="empty-icon" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <h3>Noch kein Projekt geöffnet</h3>
          <p>Öffne eine lokale Projektdatei, um mit der Planung zu starten.</p>
          <p className="setup-note">Projektdateien und Funktionen folgen schrittweise.</p>
        </div>
      </section>

      <footer className="app-footer">
        <span>GU Bauplanung</span>
        <span>Version 0.1 · Lokale Datenhaltung</span>
      </footer>
    </main>
  );
}

export default App;
