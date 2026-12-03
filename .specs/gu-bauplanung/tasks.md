# Ausführungsstand: GU-Bauprojektplanung

## Status
- **Aktuelle Phase:** Implementierung
- **Zuletzt aktualisiert:** 2026-12-03
- **Aktiver Blocker:** GitHub Actions workflow run #1 (Grundgerüst) wurde als «Queued» angezeigt. Domain-Unit-Tests sind ergänzt, aber ihre Ausführung ist noch nicht bestätigt. Die GitHub-Pages-Quelle muss für Deployment auf «GitHub Actions» gesetzt sein.

## Handoff-Notizen (zuerst lesen beim Fortsetzen)
Spezifikation ist freigegeben. T0–T2 sind umgesetzt. T2 hat Datenmodelle in `src/domain/models.ts`, reine Berechnungen in `src/domain/calculations.ts` und Unit-Tests in `src/domain/calculations.test.ts` ergänzt. Geldwerte in den Domain-Typen werden als ganzzahlige Rappen (`Cents`) geführt, damit Differenzen exakt bleiben; UI-/Dateiformat kann sie als CHF-Beträge darstellen. Tests/Lint/Build sind mangels ausgeführter Actions noch nicht als grün bestätigt. Nächster Schritt T3: versioniertes ZIP-Projektarchiv mit JSON-Manifest und PDF-Bytes erstellen/lesen und Roundtrip testen.

## Aufgaben-Checkliste

### Vor Umsetzung
- [x] **T0:** Spezifikation und Aufgabenliste durch Auftraggeber prüfen/freigeben; offene Details und Änderungsvorschläge einarbeiten.

### Implementierung
- [x] **T1:** Statische React/TypeScript/Vite-App samt Tests, Linting und GitHub-Pages-Build/Deployment konfigurieren. (Konfiguration umgesetzt; CI-Ausführung noch ausstehend.)
- [x] **T2:** Domänenmodelle und reine Berechnungen implementieren; Unit-Tests für BKP-, Kosten-, Rechnungs- und Summenlogik ergänzen. (Unit-Tests geschrieben; CI-Ausführung noch ausstehend.)
- [ ] **T3:** Versioniertes Projekt-Archivformat implementieren (JSON + PDF-Anhänge in ZIP); Roundtrip-Tests für Erstellen/Öffnen/Speichern.
- [ ] **T4:** Dateiauswahl, Speichern, Browserberechtigungen, Konflikterkennung und Fallback für nicht unterstützte Browser umsetzen.
- [ ] **T5:** Fünf zuletzt geöffnete Projektdateien browserlokal persistieren, erneut öffnen und Einträge entfernen.
- [ ] **T6:** BKP-Stammverwaltung mit Excel-Import/-Export, Vorschau und Validierung umsetzen.
- [ ] **T7:** Projektübersicht und BKP-Kostenmatrix mit Filtern, Ein-/Ausblenden, Bearbeitung und Summen umsetzen.
- [ ] **T8:** Kunden-Auftragsbetrag sowie Akonto-/Schlussrechnungen und Fakturierungsdifferenz umsetzen.
- [ ] **T9:** PDF-Anhänge pro BKP/projektweit, einzelnes Öffnen und Sammel-ZIP implementieren.
- [ ] **T10:** Fehler-/Konfliktzustände, Datenschutz-/Bedienhinweise und README vervollständigen.
- [ ] **T11:** Tests, Linting, Produktionsbuild und manuelle Chrome-/Edge-Checks ausführen; Befunde korrigieren.

## Checkpoint-Regel
Nach jeder abgeschlossenen Implementierungsaufgabe wird diese Aufgabe markiert, der Handoff-Abschnitt auf den nächsten konkreten Schritt aktualisiert und die relevanten Tests protokolliert.
