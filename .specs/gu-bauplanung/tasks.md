# Ausführungsstand: GU-Bauprojektplanung

## Status
- **Aktuelle Phase:** Spezifikationsprüfung
- **Zuletzt aktualisiert:** 2026-12-03
- **Aktiver Blocker:** Freigabe von `.specs/gu-bauplanung/spec.md` und `.specs/gu-bauplanung/tasks.md` durch die anfragende Person erforderlich, bevor Anwendungscode geschrieben wird.

## Handoff-Notizen (zuerst lesen beim Fortsetzen)
Das GitHub-Repository `adrianaleuenberger-byte/gu` war leer. Anforderungen wurden erhoben. Festgelegte Rahmenbedingungen: GitHub-hosted static browser app, keine Daten-Cloud/kein Login, Projektdatei mit eingebetteten PDFs auf lokalem/geteiltem Laufwerk, Chrome/Edge primär, Dateizugriff per Dateiauswahl, fünf zuletzt geöffnete Dateien je Browserprofil, keine gleichzeitige Bearbeitung derselben Datei, Rechnungsbeträge inkl. MWST ohne MWST-Berechnung. Nach Freigabe zuerst T1 (Toolchain/Grundgerüst) bearbeiten. Vor Umsetzung offene Spezifikationsdetails aus Review übernehmen.

## Aufgaben-Checkliste

### Vor Umsetzung
- [ ] **T0:** Spezifikation und Aufgabenliste durch Auftraggeber prüfen/freigeben; offene Details und Änderungsvorschläge einarbeiten.

### Implementierung (erst nach T0)
- [ ] **T1:** Statische React/TypeScript/Vite-App samt Tests, Linting und GitHub-Pages-Build/Deployment konfigurieren.
- [ ] **T2:** Domänenmodelle und reine Berechnungen implementieren; Unit-Tests für BKP-, Kosten-, Rechnungs- und Summenlogik ergänzen.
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
