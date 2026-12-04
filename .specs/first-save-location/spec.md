# Spezifikation: Speicherort beim ersten Speichern

**Stand:** 4. Dezember 2026  
**Status:** Vom Auftraggeber freigegeben; Umsetzung auf `main`

## Übersicht und Ziel

Beim ersten Speichern eines neu erstellten Projekts soll die Person – wie bei «Speichern unter» unter Windows – den lokalen Speicherort und Dateinamen selbst bestimmen können. Nach erfolgreichem Speichern bleibt die gewählte Datei für die laufende App-Sitzung als Ziel hinterlegt. Weitere Speichervorgänge schreiben direkt in dieselbe Datei.

## Gewünschtes Verhalten

1. Beim ersten Speichern öffnet die App den Chrome-Speicherort-Dialog direkt als Reaktion auf den Klick auf «Speichern».
2. Im Dialog kann die Person einen neuen Dateinamen/Ort wählen oder eine bestehende `.gu-projekt`-Datei auswählen und überschreiben.
3. Nach erfolgreicher Auswahl verwendet die App dasselbe Dateiziel für alle weiteren Speicherungen in der laufenden Sitzung. Es entstehen keine neuen Kopien bei jedem Klick auf «Speichern».
4. Wird der Dialog abgebrochen, wird nichts gespeichert; Änderungen bleiben erhalten.
5. Lehnt Chrome den Dialog ab, zeigt die App zusätzlich zum verständlichen Hinweis den konkreten Browser-Fehler, damit die Ursache sichtbar ist. Es gibt keinen automatischen Download.
6. Im ursprünglichen Save-Dialog wird nur ein vorgeschlagener Dateiname übergeben; die Endung `.gu-projekt` ist darin enthalten. Der Browser erhält keine unnötigen Filteroptionen.
7. Projektdateien bleiben lokal; es wird kein Server-Upload ergänzt.

## Bestehende Architektur

Die App ist eine statische React-/TypeScript-Anwendung. In Chrome wird die File System Access API verwendet. Ein Datei-Handle erlaubt das spätere Schreiben in dieselbe Datei. Der vorangehende Build-/Deployment-Fehler ist behoben; der verbleibende Fehler entsteht im Browser-Speicherort-Dialog. Bisher wurde dessen Originalfehler durch eine generische Meldung ersetzt.

## Betroffene Dateien

- `src/App.tsx` — Aufruf des Speicherort-Dialogs vor Archiv-Erstellung und Aufbewahrung des Dateihandles.
- `src/persistence/fileAccess.ts` — minimaler Dialogaufruf und Anzeige des ursprünglichen Browser-Fehlers.
- `src/persistence/fileAccess.test.ts` — Test für Picker-Optionen und Fehlerdetails.
- `src/App.save.test.tsx` — Regressionstests für Reihenfolge, Folgespeicherung, Abbruch und Fehler.
- `README.md` — Verhalten des Speicherns dokumentieren.

## Akzeptanz- und Verifikationskriterien

- Der erste Klick auf «Speichern» öffnet den Chrome-Speicherort-Dialog mit vorgeschlagenem Namen `Projektname.gu-projekt`.
- Bestehende Projektdateien können im Dialog ausgewählt und bestätigt überschrieben werden.
- Nach erfolgreichem Speichern überschreibt der nächste Klick auf «Speichern» dieselbe Datei.
- Picker-Abbruch lässt Projekt und Änderungen unverändert.
- Ein echter Picker-Fehler zeigt seinen Browser-Namen und die konkrete Meldung statt nur eines generischen Texts.
- `npm test`, `npm run lint` und `npm run build` bestehen; anschliessend manueller Test in Chrome über die GitHub-Pages-URL.

## Einschränkungen / Nicht-Ziele

- Kein automatischer Download, wenn der Chrome-Speicherort-Dialog abgelehnt wird.
- Keine Server- oder Cloud-Speicherung.
- Keine Änderung am Projektarchivformat oder an der Konflikterkennung bereits geöffneter Dateien.
