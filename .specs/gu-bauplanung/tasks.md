# Ausführungsstand: GU-Bauprojektplanung

## Status
- **Aktuelle Phase:** Validierung / Pages-Deployment
- **Zuletzt aktualisiert:** 2026-12-04
- **Aktiver Blocker:** Deployment muss nach der Condition-Korrektur erneut ausgeführt und geprüft werden.

## Handoff-Notizen (zuerst lesen beim Fortsetzen)
Der Build-Job lief durch, aber Pages wurde nicht deployed, weil `deploy.if` nur `push` auf `main` erlaubte; manuelle `workflow_dispatch`-Runs wurden dadurch übersprungen. In Commit `52bbef8` wurde die Bedingung auf `github.ref == 'refs/heads/main'` geändert: erfolgreiche Pushes und manuelle Runs von `main` deployen, Pull Requests bleiben ausgeschlossen. Bitte den Workflow erneut über **Actions → Build and deploy GU Bauplanung → Run workflow** auf `main` starten und den Deployment-Job/Pages-URL prüfen. T11 bleibt offen bis erfolgreicher Pages-Deploy und manuelle Chrome-/Edge-Prüfung.

## Aufgaben-Checkliste

### Vor Umsetzung
- [x] **T0:** Spezifikation und Aufgabenliste durch Auftraggeber prüfen/freigeben; offene Details und Änderungsvorschläge einarbeiten.

### Implementierung
- [x] **T1:** Statische React/TypeScript/Vite-App samt Tests, Linting und GitHub-Pages-Build/Deployment konfigurieren. (Konfiguration umgesetzt; aktueller Pages-Deployment-Condition-Fix in `52bbef8`; Verifikation ausstehend.)
- [x] **T2:** Domänenmodelle und reine Berechnungen implementieren; Unit-Tests für BKP-, Kosten-, Rechnungs- und Summenlogik ergänzen. (Tests geschrieben; CI-Ausführung ausstehend.)
- [x] **T3:** Versioniertes Projekt-Archivformat implementieren (JSON + PDF-Anhänge in ZIP); Roundtrip-Tests für Erstellen/Öffnen/Speichern. (Tests geschrieben; CI-Ausführung ausstehend.)
- [x] **T4:** Dateiauswahl, Speichern, Browserberechtigungen, Konflikterkennung und Fallback für nicht unterstützte Browser umsetzen. (API und Download-Fallback umgesetzt; Tests geschrieben, CI-Ausführung ausstehend.)
- [x] **T5:** Fünf zuletzt geöffnete Projektdateien browserlokal persistieren, erneut öffnen und Einträge entfernen. (IndexedDB und Tests umgesetzt; CI-Ausführung ausstehend.)
- [x] **T6:** BKP-Stammverwaltung mit Excel-Import/-Export, Vorschau und Validierung umsetzen. (Datenlayer, Workbook-Konvertierung und Tests umgesetzt; CI-Ausführung ausstehend.)
- [x] **T7:** Projektübersicht und BKP-Kostenmatrix mit Filtern, Ein-/Ausblenden, Bearbeitung und Summen umsetzen. (UI und Tests umgesetzt; CI-Ausführung ausstehend.)
- [x] **T8:** Kunden-Auftragsbetrag sowie Akonto-/Schlussrechnungen und Fakturierungsdifferenz umsetzen. (UI und Tests umgesetzt; CI-Ausführung ausstehend.)
- [x] **T9:** PDF-Anhänge pro BKP/projektweit, einzelnes Öffnen und Sammel-ZIP implementieren. (UI und Bundle-Test umgesetzt; CI-Ausführung ausstehend.)
- [x] **T10:** Fehler-/Konfliktzustände, Datenschutz-/Bedienhinweise und README vervollständigen.
- [ ] **T11:** Tests, Linting, Produktionsbuild und manuelle Chrome-/Edge-Checks ausführen; Pages-Deployment bestätigen und Befunde korrigieren.

## Checkpoint-Regel
Nach jeder abgeschlossenen Implementierungsaufgabe wird diese Aufgabe markiert, der Handoff-Abschnitt auf den nächsten konkreten Schritt aktualisiert und die relevanten Tests protokolliert.
