# Ausführungsstand: GU-Bauprojektplanung

## Status
- **Aktuelle Phase:** Validierung / GitHub-Actions-Freigabe
- **Zuletzt aktualisiert:** 2026-12-03
- **Aktiver Blocker:** Workflow run #1 ist weiterhin «Queued»; automatische Tests, Linting und Build sind nicht verifiziert. Die aktuelle Workflow-Version ist in `.github/workflows/deploy.yml` auf die aktuellen Actions aktualisiert und enthält `workflow_dispatch`.

## Handoff-Notizen (zuerst lesen beim Fortsetzen)
Spezifikation ist freigegeben. T0–T10 sind implementiert. Letzter Code-/Dokumentationsstand liegt auf `main` (Commit `720037b` plus dieser Checkpoint). Der GitHub-Actions-Tab zeigt nur den ersten Workflow-Lauf, der als queued stehen bleibt; neue API-Pushes haben keinen weiteren Lauf ausgelöst. Zum Fortsetzen in GitHub **Actions → Build and deploy GU Bauplanung → Run workflow** manuell starten, in **Settings → Pages** als Quelle **GitHub Actions** setzen und danach Logs/Checks abrufen. Erst nach grünem Lauf T11 abhaken. Danach mindestens Chrome- und Edge-Manuelltest. Die App führt keine Daten-Uploads durch; Projektdaten bleiben in `.gu-projekt`-Dateien.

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
