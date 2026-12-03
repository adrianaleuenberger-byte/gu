# Ausführungsstand: GU-Bauprojektplanung

## Status
- **Aktuelle Phase:** Implementierung
- **Zuletzt aktualisiert:** 2026-12-03
- **Aktiver Blocker:** GitHub Actions runs bleiben «Queued»; Tests und Produktionsbuild sind noch nicht bestätigt. GitHub Pages muss für Deployment auf «GitHub Actions» konfiguriert sein.

## Handoff-Notizen (zuerst lesen beim Fortsetzen)
Spezifikation ist freigegeben. T0–T7 sind umgesetzt. T7 hat `src/App.tsx` mit Projektübersicht, lokaler Projektdatei öffnen/speichern, fünf Recents, neuer Projektvorlage, BKP-Stamm-Dialog und Metadatenansicht verdrahtet. `CostMatrix` zeigt KV, vier Offerten, Annahme, bezahlte/unbezahlte Rechnungen, offenen Betrag, KV-Differenz, Summen und Abgerechnet; leere BKPs sind standardmässig ausgeblendet und «Alle BKP anzeigen» blendet sie ein. Tests für App-Dashboard und Geldbetragseingabe hinzugefügt. Nächster Schritt T8: Kunden-Auftragsbetrag und Akonto-/Schlussrechnungen in Projektmodell und UI ergänzen. CI ist weiterhin nicht ausgeführt.

## Aufgaben-Checkliste

### Vor Umsetzung
- [x] **T0:** Spezifikation und Aufgabenliste durch Auftraggeber prüfen/freigeben; offene Details und Änderungsvorschläge einarbeiten.

### Implementierung
- [x] **T1:** Statische React/TypeScript/Vite-App samt Tests, Linting und GitHub-Pages-Build/Deployment konfigurieren. (Konfiguration umgesetzt; CI-Ausführung noch ausstehend.)
- [x] **T2:** Domänenmodelle und reine Berechnungen implementieren; Unit-Tests für BKP-, Kosten-, Rechnungs- und Summenlogik ergänzen. (Tests geschrieben; CI-Ausführung noch ausstehend.)
- [x] **T3:** Versioniertes Projekt-Archivformat implementieren (JSON + PDF-Anhänge in ZIP); Roundtrip-Tests für Erstellen/Öffnen/Speichern. (Tests geschrieben; CI-Ausführung noch ausstehend.)
- [x] **T4:** Dateiauswahl, Speichern, Browserberechtigungen, Konflikterkennung und Fallback für nicht unterstützte Browser umsetzen. (API und Download-Fallback umgesetzt; Tests geschrieben, CI-Ausführung noch ausstehend.)
- [x] **T5:** Fünf zuletzt geöffnete Projektdateien browserlokal persistieren, erneut öffnen und Einträge entfernen. (IndexedDB und Tests umgesetzt; CI-Ausführung noch ausstehend.)
- [x] **T6:** BKP-Stammverwaltung mit Excel-Import/-Export, Vorschau und Validierung umsetzen. (Datenlayer, Workbook-Konvertierung und Tests umgesetzt; CI-Ausführung noch ausstehend.)
- [x] **T7:** Projektübersicht und BKP-Kostenmatrix mit Filtern, Ein-/Ausblenden, Bearbeitung und Summen umsetzen. (UI und Tests umgesetzt; CI-Ausführung noch ausstehend.)
- [ ] **T8:** Kunden-Auftragsbetrag sowie Akonto-/Schlussrechnungen und Fakturierungsdifferenz umsetzen.
- [ ] **T9:** PDF-Anhänge pro BKP/projektweit, einzelnes Öffnen und Sammel-ZIP implementieren.
- [ ] **T10:** Fehler-/Konfliktzustände, Datenschutz-/Bedienhinweise und README vervollständigen.
- [ ] **T11:** Tests, Linting, Produktionsbuild und manuelle Chrome-/Edge-Checks ausführen; Befunde korrigieren.

## Checkpoint-Regel
Nach jeder abgeschlossenen Implementierungsaufgabe wird diese Aufgabe markiert, der Handoff-Abschnitt auf den nächsten konkreten Schritt aktualisiert und die relevanten Tests protokolliert.
