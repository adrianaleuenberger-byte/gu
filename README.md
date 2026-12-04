# GU Bauplanung

Browser-Anwendung zur Planung und Überwachung von GU-/TU-Bauprojekten. Sie wird als statische Website über GitHub Pages ausgeliefert. Auf den Geschäftscomputern muss kein Node.js installiert werden; Node.js wird nur beim Entwickeln und beim Build in GitHub Actions verwendet.

## Datenhaltung und Datenschutz

- Die App hat kein Backend, keine Anmeldung und keine Telemetrie.
- Projektdateien und PDFs werden nicht an GitHub oder einen App-Server übertragen.
- Ein Projekt wird als einzelne `.gu-projekt`-Datei gespeichert. Technisch ist sie ein ZIP-Archiv mit versioniertem JSON-Manifest und PDF-Anhängen.
- In unterstützten Browsern erscheint beim ersten Speichern eines neuen Projekts ein Speicherort-Dialog («Speichern unter»). Danach speichert die App während der laufenden Sitzung direkt in dieselbe Datei. Wird der Dialog abgebrochen oder schlägt er fehl, bleiben die Änderungen erhalten; es wird nicht automatisch ein Download gestartet.
- Unterstützte Chromium-Browser können lokale Dateien und zugängliche Netzwerk-/Laufwerksdateien verwenden. Ohne File System Access API kann die App über Datei-Upload öffnen und eine aktualisierte Kopie herunterladen. In diesem Fallback richtet sich der Speicherort nach den Download-Einstellungen des Browsers und kann nicht durch die App garantiert ausgewählt werden.
- Pro Projektdatei soll nur eine Person gleichzeitig Änderungen speichern. Vor dem Speichern prüft die App die Datei auf Änderungen seit dem Öffnen und verhindert bei erkanntem Konflikt das stille Überschreiben. Das ist keine netzwerkweite Dateisperre.
- Die Liste der fünf zuletzt geöffneten Dateien ist in IndexedDB des jeweiligen Browserprofils gespeichert. Sie wird nicht zwischen Geräten synchronisiert. Browserdaten zu löschen entfernt die Merkliste, nicht die Projektdateien.

## BKP-Stamm

Beim ersten Start sind die BKP-Hauptgruppen 0–9 als editierbarer Starterstamm vorhanden. Detaillierte BKP-Kataloge können aus Excel importiert werden. Die App liest das erste Tabellenblatt mit den Spalten `Nummer` und `Bezeichnung`; beim Import gibt es eine Vorschau, und fehlerhafte Zeilen werden nicht übernommen. Export erstellt `BKP-Stamm.xlsx`. Der BKP-Stamm liegt lokal im Browserprofil; für mehrere Computer den Stamm je Gerät importieren oder dieselbe Excel-Datei verwenden. Projektdateien enthalten ihren BKP-Snapshot.

Die eingebauten Bezeichnungen der BKP-Hauptgruppen basieren auf dem öffentlich sichtbaren CRB-Auszug BKP 2017; der detaillierte Normkatalog ist nicht mitgeliefert. Für den vollständigen Firmenkatalog bitte die vorhandene/lizenzierte Excel-Datei importieren.

## Geldbeträge

Beträge werden inklusive MWST eingegeben. Die Anwendung zerlegt oder berechnet keine MWST. Intern werden CHF-Beträge in ganzen Rappen gerechnet; die Anzeige ist in CHF.

## Entwicklung

```sh
npm install
npm run dev
```

Qualitätsprüfungen und Build:

```sh
npm run lint
npm test
npm run build
```

## GitHub Pages

Der Workflow `.github/workflows/deploy.yml` prüft den Code und baut die statische Website. In den Repository-Einstellungen muss unter **Settings → Pages → Build and deployment → Source** die Quelle **GitHub Actions** gewählt sein. Zum manuellen Start den Workflow **Build and deploy GU Bauplanung** im GitHub-Actions-Tab öffnen und **Run workflow** wählen. Die Vite-Basis ist auf das Repository `/gu/` eingestellt. Die Code-Website selbst ist öffentlich erreichbar; die lokalen Projektinhalte werden davon getrennt in den Projektdateien gehalten.
