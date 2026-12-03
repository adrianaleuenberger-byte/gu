# Ausführungsstand: GU-Bauprojektplanung

## Status
- **Aktuelle Phase:** Validierung / GitHub-Actions-Freigabe
- **Zuletzt aktualisiert:** 2026-12-03
- **Aktiver Blocker:** Noch kein erfolgreicher Lint/Test/Build-Lauf nach den neuesten Korrekturen.

## Handoff-Notizen (zuerst lesen beim Fortsetzen)
Lint-Fehler aus dem gemeldeten Lauf wurden korrigiert: `createProject` wird im Formular verwendet statt ungenutzt zu bleiben; `createPdfBundle` liegt neu in `src/persistence/pdfBundle.ts`, ausserhalb der React-Komponente, damit Fast Refresh nur Komponenten exportiert. Der ZIP-Test importiert den Helper direkt. Änderungen liegen auf `main` (Fix-Commits `7c09812`, `dfdb26c`, `8ab56ec`). Bitte Workflow erneut ausführen und das nächste Ergebnis auswerten. T11 bleibt offen, bis Lint, Tests und Build grün sind und mindestens Chrome/Edge manuell geprüft wurden. GitHub Actions Liste zeigt den ersten alten Lauf weiter queued; Run-Workflow manuell starten, falls Push keinen Lauf triggert.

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
