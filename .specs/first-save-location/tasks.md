# Ausführungsstand: Speicherort beim ersten Speichern

## Status
- **Aktuelle Phase:** Fehlerdiagnose / Validierung
- **Zuletzt aktualisiert:** 2026-12-04
- **Aktiver Blocker:** Der native Chrome-Speicherort-Dialog wird abgelehnt; bisher wurde der eigentliche Browserfehler verschleiert.

## Handoff-Notizen (zuerst lesen beim Fortsetzen)
Der Auftraggeber bestätigte folgenden Ablauf: erster Speichervorgang wie «Speichern unter» mit Wahl eines neuen oder bestehenden Dateiziels; nach Auswahl schreiben alle weiteren Speichervorgänge in derselben Sitzung in genau diese Datei. Kein automatischer Download als Ausweichlösung. Die neueste Änderung vereinfacht die Optionen für `showSaveFilePicker` auf den vorgeschlagenen Dateinamen und gibt den ursprünglichen Browser-Fehler weiter. Nächster Schritt: Actions-Lauf prüfen; dann auf der Pages-App in Chrome den Dialog testen und, falls er weiter scheitert, den nun sichtbaren Fehlernamen/-text als konkrete Ursache behandeln.

## Aufgaben-Checkliste

- [x] **T1:** Speicherort-Dialog vor der Archiv-Erstellung öffnen und Dateihandle für Folgespeicherungen behalten (`src/App.tsx`).
- [x] **T2:** Picker-Optionen minimieren und Ursache eines Chrome-Dialogfehlers sichtbar machen (`src/persistence/fileAccess.ts`).
- [x] **T3:** Regressionstests für Auswahlreihenfolge, Folgespeichern, Abbruch und Fehler ergänzen (`src/App.save.test.tsx`, `src/persistence/fileAccess.test.ts`).
- [ ] **T4:** Tests, Linting und Produktionsbuild ausführen; die veröffentlichte Chrome-App testen und anhand des konkreten Browserfehlers nachbessern.

## Checkpoint-Regel
Nach jeder abgeschlossenen Aufgabe wird diese markiert und der Handoff-Abschnitt auf die nächste konkrete Datei bzw. Funktion aktualisiert. Verifikationsresultate werden hier festgehalten.