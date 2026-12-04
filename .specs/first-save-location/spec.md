# Spezifikation: Speicherort beim ersten Speichern

**Stand:** 4. Dezember 2026  
**Status:** Vom Auftraggeber freigegeben; umgesetzt auf `main`

## Übersicht und Ziel

Beim ersten Speichern eines neu erstellten Projekts soll die Person – wie bei «Speichern unter» unter Windows – den lokalen Speicherort und Dateinamen selbst bestimmen können. Nach erfolgreichem Speichern bleibt die gewählte Datei für die laufende App-Sitzung als Ziel hinterlegt. Weitere Speichervorgänge schreiben direkt in diese Datei und öffnen keinen erneuten Speicherort-Dialog.

## Bestehende Architektur

Die App ist eine statische React-/TypeScript-Anwendung. In unterstützten Browsern wird die File System Access API verwendet; sonst wird die Projektdatei als Download bereitgestellt. Der bestehende Aufruf `saveCurrentProject` wartete zuerst auf die asynchrone Archiv-Erstellung und öffnete erst danach den Speicherort-Dialog. Dadurch konnte die direkte Nutzeraktion für den Dialog verloren gehen.

## Anforderungen

1. Beim ersten Speichern eines neuen Projekts wird in unterstützten Browsern ein Speicherort-Dialog angezeigt. Der Aufruf des Dialogs erfolgt direkt aus der Speichern-Aktion und vor anderen asynchronen Arbeiten.
2. Nach erfolgreicher Auswahl wird die Projektdatei am ausgewählten Ort gespeichert. Das Dateihandle wird für die aktive Sitzung behalten; nachfolgende Speichervorgänge schreiben ohne erneute Auswahl in dieselbe Datei.
3. Wird der Dialog von der Person abgebrochen, wird nichts gespeichert. Das Projekt und alle ungespeicherten Änderungen bleiben erhalten; der Abbruch wird nicht als Speicherfehler behandelt.
4. Schlägt der Speicherort-Dialog aus einem anderen Grund fehl, wird eine verständliche Fehlermeldung angezeigt. Es wird nicht automatisch auf einen Download ausgewichen; ungespeicherte Änderungen bleiben für einen erneuten Versuch erhalten.
5. Wird nach Auswahl des Speicherorts das Schreiben selbst nicht abgeschlossen, bleiben die Änderungen erhalten. Das ausgewählte Dateiziel soll für einen erneuten Speicherversuch in derselben Sitzung verfügbar bleiben.
6. In Browsern ohne File System Access API bleibt der vorhandene Download-Fallback bestehen. Ob dieser Browser einen Speicherort-Dialog anzeigt, hängt von den Download-Einstellungen des Browsers ab; eine explizite Ortsauswahl kann dort nicht garantiert werden.
7. Projektdateien und Projektdaten werden weiterhin ausschliesslich lokal gespeichert; es wird kein Server-Upload ergänzt.

## Betroffene Dateien

- `src/App.tsx` — Reihenfolge der ersten Speicherauswahl und Archiv-Erstellung; Dateihandle für Folgespeicherungen verwenden.
- `src/App.save.test.tsx` — Regressionstests für Reihenfolge, Folgespeicherung, Abbruch und Dialogfehler.
- `README.md` — Verhalten beim ersten Speichern und Einschränkung des Browser-Fallbacks dokumentieren.

## Akzeptanz- und Verifikationskriterien

- Beim ersten Speichern wird der native Speicherort-Dialog vor dem Erstellen des Projektarchivs aufgerufen.
- Nach erfolgreichem ersten Speichern öffnet ein weiterer Speichervorgang keinen zweiten Speicherort-Dialog und aktualisiert die gewählte Datei.
- Ein abgebrochener Dialog erzeugt weder eine Datei noch einen Fehler; Änderungen bleiben offen.
- Ein anderer Dialogfehler löst keinen Download-Fallback aus, zeigt eine verständliche Meldung und lässt Änderungen ungespeichert.
- Nach Fehler beim Schreiben kann die Person mit den erhaltenen Änderungen erneut speichern.
- `npm test`, `npm run lint` und `npm run build` bestehen. Manuelle Prüfung in Chrome und Edge bestätigt die Auswahl beim ersten Speichern und direktes Überschreiben bei Folgespeicherungen.

## Einschränkungen / Nicht-Ziele

- Kein Ersatz für eine native Desktop-Anwendung und keine Garantie für einen systemeigenen Speicherort-Dialog in Browsern ohne File System Access API.
- Keine stille Speicherung nach Dialogabbruch oder Dialogfehler.
- Keine Änderung am Projektarchivformat, an Konflikterkennung oder an den Browser-Berechtigungen bereits geöffneter Dateien.
