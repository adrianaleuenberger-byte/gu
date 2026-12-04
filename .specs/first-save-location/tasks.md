# Ausführungsstand: Speicherort beim ersten Speichern

## Status
- **Aktuelle Phase:** Validierung
- **Zuletzt aktualisiert:** 2026-12-04
- **Aktiver Blocker:** Automatisierte Checks und manuelle Browserprüfung noch nicht abgeschlossen.

## Handoff-Notizen (zuerst lesen beim Fortsetzen)
Implementierung, Regressionstests und README-Änderung sind auf `main` committed. `saveCurrentProject` startet den Speicherort-Dialog vor der Archiv-Erstellung, behält das ausgewählte Handle für Wiederholungsversuche und verwendet es für spätere Speichervorgänge. Picker-Abbruch bleibt ohne Download; Picker-Fehler zeigen die Fehlermeldung und erhalten ungespeicherte Änderungen. CI-Fehler wurden untersucht: Tests liefen ohne explizites RTL-Cleanup zwischen Fällen weiter und interagierten dadurch mit alten App-Instanzen. `afterEach(cleanup)` wurde ergänzt; die Testausführung auf dem neuesten Commit ist abzuwarten. Danach Chrome-/Edge-Verhalten manuell prüfen, soweit die Umgebung dies ermöglicht.

## Aufgaben-Checkliste

- [x] **T1:** Ersten Speicherort direkt aus der Speichern-Aktion auswählen; ausgewähltes Dateihandle für Speichern und Folgespeichern verwenden; Abbruch und Fehler korrekt behandeln (`src/App.tsx`).
- [x] **T2:** Regressionstests für Picker-vor-Archiv-Reihenfolge, erneutes Speichern ohne zweiten Picker, Abbruch ohne Datei und Fehler mit erhaltenen Änderungen ergänzen (`src/App.save.test.tsx`). Tests verwenden jetzt explizites Cleanup zwischen gerenderten App-Instanzen; Ausführung auf neuestem Commit ausstehend.
- [x] **T3:** README zum ersten «Speichern unter», Folgespeichern und Browser-Fallback aktualisieren.
- [ ] **T4:** Tests, Linting und Produktionsbuild ausführen; Änderungen korrigieren und Chrome-/Edge-Verhalten manuell prüfen, soweit die Umgebung dies ermöglicht.

## Checkpoint-Regel
Nach jeder abgeschlossenen Aufgabe wird diese markiert und der Handoff-Abschnitt auf die nächste konkrete Datei bzw. Funktion aktualisiert. Verifikationsresultate werden hier festgehalten.