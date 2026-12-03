# Ausführungsstand: GU-Bauprojektplanung

## Status
- **Aktuelle Phase:** Validierung / erneuter Testlauf
- **Zuletzt aktualisiert:** 2026-12-03
- **Aktiver Blocker:** Noch kein erneuter erfolgreicher Lint/Test/Build-Lauf nach den neuesten Testkorrekturen.

## Handoff-Notizen (zuerst lesen beim Fortsetzen)
Der vom Auftraggeber gesendete Vitest-Log meldete drei Ursachen. Korrekturen liegen auf `main` (Commit `487a6fd`):
1. Excel-Test verwendete Header `Code`/`Name`, die der Import absichtlich als gültige Aliase akzeptiert; der Negativtest nutzt nun nicht unterstützte Header.
2. Recent-Projects-Test speicherte Methoden-haltige Mock-Handles in fake-indexeddb und löste `DataCloneError` aus; Test verwendet nun einen serialisierbaren Handle-Platzhalter (nur `name`).
3. React-Tests verwendeten kein explizites Cleanup, wodurch mehrere Renderings im selben Testfile kollidierten; `afterEach(cleanup)` ergänzt. CHF-Test akzeptiert Schweizer Apostroph-Varianten.
Bitte Workflow erneut ausführen. Nächster Schritt: Resultate prüfen und weitere echte Fehler beheben. T11 bleibt offen, bis Lint, sämtliche Tests und Build grün sind; danach Browserprüfung Chrome/Edge.

## Aufgaben-Checkliste

### Vor Umsetzung
- [x] **T0:** Spezifikation und Aufgabenliste durch Auftraggeber prüfen/freigeben; offene Details und Änderungsvorschläge einarbeiten.

### Implementierung
- [x] **T1:** Statische React/TypeScript/Vite-App samt Tests, Linting und GitHub-Pages-Build/Deployment konfigurieren. (Konfiguration umgesetzt; CI-Ausführung ausstehend.)
- [x] **T2:** Domänenmodelle und reine Berechnungen implementieren; Unit-Tests für BKP-, Kosten-, Rechnungs- und Summenlogik ergänzen. (Tests geschrieben; CI-Ausführung ausstehend.)
- [x] **T3:** Versioniertes Projekt-Archivformat implementieren (JSON + PDF-Anhänge in ZIP); Roundtrip-Tests für Erstellen/Öffnen/Speichern. (Tests geschrieben; CI-Ausführung ausstehend.)
- [x] **T4:** Dateiauswahl, Speichern, Browserberechtigungen, Konflikterkennung und Fallback für nicht unterstützte Browser umsetzen. (API und Download-Fallback umgesetzt; Tests geschrieben, CI-Ausführung ausstehend.)
- [x] **T5:** Fünf zuletzt geöffnete Projektdateien browserlokal persistieren, erneut öffnen und Einträge entfernen. (IndexedDB und Tests umgesetzt; CI-Ausführung ausstehend.)
- [x] **T6:** BKP-Stammverwaltung mit Excel-Import/-Export, Vorschau und Validierung umsetzen. (Datenlayer, Workbook-Konvertierung und Tests umgesetzt; CI-Ausführung ausstehend.)
- [x] **T7:** Projektübersicht und BKP-Kostenmatrix mit Filtern, Ein-/Ausblenden, Bearbeitung und Summen umsetzen. (UI und Tests umgesetzt; CI-Ausführung ausstehend.)
- [x] **T8:** Kunden-Auftragsbetrag sowie Akonto-/Schlussrechnungen und Fakturierungsdifferenz umsetzen. (UI und Tests umgesetzt; CI-Ausführung ausstehend.)
- [x] **T9:** PDF-Anhänge pro BKP/projektweit, einzelnes Öffnen und Sammel-ZIP implementieren. (UI und Bundle-Test umgesetzt; CI-Ausführung ausstehend.)
- [x] **T10:** Fehler-/Konfliktzustände, Datenschutz-/Bedienhinweise und README vervollständigen.
- [ ] **T11:** Tests, Linting, Produktionsbuild und manuelle Chrome-/Edge-Checks ausführen; Befunde korrigieren.

## Checkpoint-Regel
Nach jeder abgeschlossenen Implementierungsaufgabe wird diese Aufgabe markiert, der Handoff-Abschnitt auf den nächsten konkreten Schritt aktualisiert und die relevanten Tests protokolliert.
