# Ausführungsstand: GU-Bauprojektplanung

## Status
- **Aktuelle Phase:** Implementierung
- **Zuletzt aktualisiert:** 2026-12-03
- **Aktiver Blocker:** GitHub Actions runs bleiben «Queued»; T1–T5-Tests sind geschrieben, ihre Ausführung ist noch nicht bestätigt. GitHub Pages muss für Deployment auf «GitHub Actions» konfiguriert sein.

## Handoff-Notizen (zuerst lesen beim Fortsetzen)
Spezifikation ist freigegeben. T0–T5 sind umgesetzt. T5 speichert lokale File-Handles und Anzeigenamen in IndexedDB (`src/persistence/recentProjects.ts`), begrenzt die Liste auf fünf, aktualisiert Einträge über `isSameEntry` wenn verfügbar und unterstützt Anzeigen, erneutes Abrufen sowie Löschen. Tests nutzen `fake-indexeddb` und prüfen Cap, Projektdatenanzeige und Entfernen. Tests/Lint/Build sind mangels ausgeführter Actions nicht als grün bestätigt. Nächster Schritt T6: BKP-Stamm sowie Excel-Import/-Export mit Vorschau und Validierung.

## Aufgaben-Checkliste

### Vor Umsetzung
- [x] **T0:** Spezifikation und Aufgabenliste durch Auftraggeber prüfen/freigeben; offene Details und Änderungsvorschläge einarbeiten.

### Implementierung
- [x] **T1:** Statische React/TypeScript/Vite-App samt Tests, Linting und GitHub-Pages-Build/Deployment konfigurieren. (Konfiguration umgesetzt; CI-Ausführung noch ausstehend.)
- [x] **T2:** Domänenmodelle und reine Berechnungen implementieren; Unit-Tests für BKP-, Kosten-, Rechnungs- und Summenlogik ergänzen. (Tests geschrieben; CI-Ausführung noch ausstehend.)
- [x] **T3:** Versioniertes Projekt-Archivformat implementieren (JSON + PDF-Anhänge in ZIP); Roundtrip-Tests für Erstellen/Öffnen/Speichern. (Tests geschrieben; CI-Ausführung noch ausstehend.)
- [x] **T4:** Dateiauswahl, Speichern, Browserberechtigungen, Konflikterkennung und Fallback für nicht unterstützte Browser umsetzen. (API und Download-Fallback umgesetzt; Tests geschrieben, CI-Ausführung noch ausstehend.)
- [x] **T5:** Fünf zuletzt geöffnete Projektdateien browserlokal persistieren, erneut öffnen und Einträge entfernen. (IndexedDB und Tests umgesetzt; CI-Ausführung noch ausstehend.)
- [ ] **T6:** BKP-Stammverwaltung mit Excel-Import/-Export, Vorschau und Validierung umsetzen.
- [ ] **T7:** Projektübersicht und BKP-Kostenmatrix mit Filtern, Ein-/Ausblenden, Bearbeitung und Summen umsetzen.
- [ ] **T8:** Kunden-Auftragsbetrag sowie Akonto-/Schlussrechnungen und Fakturierungsdifferenz umsetzen.
- [ ] **T9:** PDF-Anhänge pro BKP/projektweit, einzelnes Öffnen und Sammel-ZIP implementieren.
- [ ] **T10:** Fehler-/Konfliktzustände, Datenschutz-/Bedienhinweise und README vervollständigen.
- [ ] **T11:** Tests, Linting, Produktionsbuild und manuelle Chrome-/Edge-Checks ausführen; Befunde korrigieren.

## Checkpoint-Regel
Nach jeder abgeschlossenen Implementierungsaufgabe wird diese Aufgabe markiert, der Handoff-Abschnitt auf den nächsten konkreten Schritt aktualisiert und die relevanten Tests protokolliert.
