# Ausführungsstand: Speicherort beim ersten Speichern

## Status
- **Aktuelle Phase:** Umsetzung
- **Zuletzt aktualisiert:** 2026-12-04
- **Aktiver Blocker:** Keine

## Handoff-Notizen (zuerst lesen beim Fortsetzen)
Die Anforderungen sind mit dem Auftraggeber abgestimmt. Als Nächstes `saveCurrentProject` in `src/App.tsx` so umbauen, dass bei einem neuen Projekt der native Speicherort-Dialog vor dem ersten `await` auf die Archiv-Erstellung ausgelöst wird. Dialogabbruch soll ohne Fehler beenden; andere Fehler sollen Änderungen erhalten und keinen Download auslösen. Nach ausgewähltem Ziel soll ein fehlgeschlagener Schreibversuch bei erneutem Speichern dasselbe Ziel verwenden. Danach Regressionstests, README und Qualitätsprüfungen.

## Aufgaben-Checkliste

- [ ] **T1:** Ersten Speicherort direkt aus der Speichern-Aktion auswählen; ausgewähltes Dateihandle für Speichern und Folgespeichern verwenden; Abbruch und Fehler korrekt behandeln (`src/App.tsx`).
- [ ] **T2:** Regressionstests für Picker-vor-Archiv-Reihenfolge, erneutes Speichern ohne zweiten Picker, Abbruch ohne Datei und Fehler mit erhaltenen Änderungen ergänzen (`src/App.test.tsx`).
- [ ] **T3:** README zum ersten «Speichern unter», Folgespeichern und Browser-Fallback aktualisieren.
- [ ] **T4:** Tests, Linting und Produktionsbuild ausführen; Änderungen korrigieren und Chrome-/Edge-Verhalten manuell prüfen, soweit die Umgebung dies ermöglicht.

## Checkpoint-Regel
Nach jeder abgeschlossenen Aufgabe wird diese markiert und der Handoff-Abschnitt auf die nächste konkrete Datei bzw. Funktion aktualisiert. Verifikationsresultate werden hier festgehalten.