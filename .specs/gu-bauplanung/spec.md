# Spezifikation: GU-Bauprojektplanung

**Stand:** 3. Dezember 2026  
**Status:** Vom Auftraggeber freigegeben; Umsetzung läuft  
**Zielgruppe:** GU-/TU-Bauunternehmen, mehrere Mitarbeitende, lokale Projektdaten

## 1. Übersicht und Ziele

Eine einfache Browser-Anwendung zur Planung und Überwachung von GU-Bauprojekten. Die Anwendung wird statisch über GitHub Pages ausgeliefert. Es gibt kein Backend, keine Anmeldung und keinen Upload von Projektdaten. Projekt- und Dokumentdaten bleiben in lokal ausgewählten Projektdateien, die auf einem lokalen oder geteilten Laufwerk liegen können.

Die aktive Projektdatei enthält die Projektdaten und angehängten PDFs. Mitarbeitende öffnen und speichern sie über eine Dateiauswahl im Browser. Eine Liste der fünf zuletzt geöffneten Projektdateien erleichtert den erneuten Zugriff. Die Liste und Datei-Berechtigungen sind lokal im jeweiligen Browserprofil und werden nicht zwischen Geräten synchronisiert.

### Ziele
- Projekte nach BKP überwachen und planen.
- Kostenansatz, Offerten, Vergabe und bezahlte Rechnungen nachvollziehbar vergleichen.
- Vereinbarte Kundenbeträge und gestellte Rechnungen sichtbar machen.
- Dokumente direkt am Projekt bzw. BKP führen, einzeln öffnen und gesammelt herunterladen.
- BKP-Stamm bearbeiten sowie mit Excel importieren/exportieren.
- Betrieb ohne Installation auf den Geschäftscomputern; Browser-App ohne Daten-Cloud.

### Nicht-Ziele für Version 1
- Mehrbenutzer-Synchronisation, Cloud-Datenbank oder gleichzeitige Bearbeitung derselben Projektdatei.
- Login, Benutzerrollen oder Rechteverwaltung.
- Buchhaltung, Zahlungsabwicklung, MWST-Berechnung oder Steuerberatung.
- Native Tauri-/Desktop-App.

## 2. Architektur

- **Frontend:** statische Single-Page-Anwendung mit React und TypeScript, gebaut mit Vite.
- **Hosting:** GitHub Pages; Build und Deployment über GitHub Actions. Das Repository muss für die vorgesehene GitHub-Pages-Veröffentlichung geeignet konfiguriert werden. Die veröffentlichte App enthält keine Projektinhalte.
- **Datenhaltung:** eine Projektdatei pro Projekt, als ZIP-Container mit eigener Dateiendung, z.B. `.gu-projekt`. Darin liegen ein versioniertes JSON-Manifest und die PDF-Anhänge. Kein Projektinhalt wird an GitHub oder einen anderen Server gesendet.
- **Dateizugriff:** File System Access API in unterstützten Chromium-Browsern (primär Chrome und Edge) für Öffnen/Speichern. Falls nicht verfügbar, Fallback über Datei-Import und Download; in diesem Fallback sind zuletzt geöffnete Dateien nur als Merkliste verfügbar und müssen erneut ausgewählt werden.
- **Zuletzt geöffnet:** maximal fünf Einträge im Browserprofil mittels IndexedDB (Datei-Handles, sofern verfügbar, plus Anzeigename und Zeitstempel). Beim Wiederöffnen Permission prüfen bzw. erneut anfragen; bei ungültigem Handle Dateiauswahl anbieten. Einträge können einzeln oder alle gelöscht werden.
- **BKP-Stamm:** getrennt von Projekten als lokal importier-/exportierbare Excel-Datei; ein browserlokaler Arbeitsstamm kann zusätzlich zur App-Nutzung gespeichert werden. Keine Synchronisation zwischen verschiedenen Rechnern. Der Stamm kann in ein Projekt eingebettet werden, damit BKP-Bezeichnungen eines bestehenden Projekts stabil bleiben.
- **PDF/ZIP:** PDF-Dateien werden im Projektcontainer eingebettet; einzelnes Öffnen via Browser-Blob-URL, Sammeldownload via ZIP.
- **Keine Telemetrie/Analytics und keine externen Daten-APIs.** Nur die statischen App-Dateien werden beim Aufruf vom Hosting geladen.

### Mehrbenutzer- und Konfliktverhalten
Alle Mitarbeitenden haben denselben Zugriff auf Dateien, die sie über ihre Dateiablage erreichen. Pro Projektdatei darf gleichzeitig nur eine Person Änderungen speichern. Vor dem Speichern wird geprüft, ob die Datei seit dem Öffnen verändert wurde (SHA-256-Fingerprint). Wenn eine Änderung erkannt wird, wird Speichern blockiert und eine klare Warnung mit Aufforderung zum erneuten Öffnen gezeigt; Änderungen werden nicht still überschrieben. Dies ist eine Konflikterkennung, keine netzwerkweite Sperre.

## 3. Datenmodell und Berechnungen

Geldwerte werden im Berechnungsmodell als ganzzahlige Rappen (CHF × 100) gespeichert, damit Differenzen exakt bleiben. Eingabe und Anzeige erfolgen inklusive MWST, ohne MWST-Aufschlüsselung oder MWST-Berechnung.

### 3.1 BKP-Stamm
- BKP-Nummer (Text, damit führende Nullen/Untergliederungen erhalten bleiben)
- Bezeichnung
- Sortierschlüssel (standardmässig BKP-Nummer)

Beim ersten Start ist ein kleiner Starterstamm mit den BKP-Hauptgruppen 0–9 vorhanden. Ein detaillierter Firmen-/Normkatalog ist nicht enthalten und kann als Excel importiert werden. Stamm bearbeiten, neu erfassen, löschen (mit Bestätigung und Schutz bei Projektverwendung), nach Nummer sortieren, Excel `.xlsx` importieren/exportieren. Importvorschau mit Validierung; fehlerhafte Zeilen dürfen nicht unbemerkt übernommen werden.

### 3.2 Projekt
- Projektname (Pflicht), optionale Projekt-/Kundennummer, Kunde, Objektadresse, Notizen.
- Projektformat-Version für spätere Migration.
- Eingebetteter BKP-Snapshot, Projekt-BKP-Zeilen und PDF-Anhänge.

### 3.3 Kosten pro BKP
- KV-Betrag.
- Bis zu vier Offerten; je Offerte Betrag und optionale Anbieter-/Notizfelder.
- Auswahl von höchstens einer angenommenen Offerte.
- Rechnungspositionen mit Nummer, Datum, Betrag inkl. MWST und bezahlt/unbezahlt-Status; bei bezahlt optional Zahlungsdatum. In der Übersicht wird die Summe bezahlter Rechnungen ausgewiesen.
- Abgerechnet-Kennzeichen.
- Option «BKP anzeigen», damit eine BKP-Zeile manuell sichtbar gehalten werden kann.

Berechnungen pro BKP und als Projekt-Summe:
- **Vergabesumme:** Betrag der ausgewählten Offerte; wenn keine Offerte ausgewählt ist, CHF 0.
- **KV-Differenz:** KV minus Vergabesumme. Positiv bedeutet unter KV, negativ über KV.
- **Noch offen:** Vergabesumme minus Summe bezahlter Rechnungen. Negative Werte werden als Überzahlung sichtbar und nicht auf null begrenzt.
- **Rechnungsstatus:** Summe bezahlter und unbezahlter Rechnungen separat anzeigen.
- **Abgerechnet:** manuelles Kennzeichen; keine automatische Steuerung durch den offenen Betrag.

Übersicht standardmässig auf BKP-Zeilen mit mindestens einem erfassten Betrag bzw. einer Rechnung beschränkt. Leere BKPs können über «Alle BKP anzeigen» eingeblendet werden. Sortierung nach BKP-Nummer.

### 3.4 Kundenbeträge und Rechnungsstellung
- Vereinbarter Kundenbetrag / Auftragsbestätigung inkl. MWST.
- Kundenrechnungen als Liste mit Typ (Akonto oder Schlussrechnung), Rechnungsnummer, Datum und Betrag inkl. MWST.
- Akonto-Rechnungen 1 bis n; höchstens eine Schlussrechnung, die nach den Akontos folgt.
- Kennzahlen: vereinbart, in Rechnung gestellt (Summe), Differenz/offen zur Fakturierung.
- Kein Zahlungseingang-/Debitorenstatus in Version 1.

### 3.5 Anhänge
- PDFs können pro BKP und projektweit hinzugefügt, entfernt und einzeln geöffnet werden.
- Sammeldownload aller Projekt-PDFs als ZIP; Dateinamen enthalten Projekt und BKP, Kollisionen werden sicher aufgelöst.
- Projektdatei enthält die Anhänge; Anhänge dürfen beim Öffnen/Speichern/Export nicht verloren gehen.

## 4. Benutzeroberfläche

- Schweizer Hochdeutsch, CHF, Schweizer Schreibweise (ss statt ß).
- Projektübersicht: zuletzt geöffnete fünf Projekte, Projekt öffnen, Projektdatei auswählen, neues Projekt, BKP-Stamm.
- Projektansicht: Projektkopf, Kostenübersicht mit Summenzeile, BKP ein-/ausblenden, Kundenabrechnung, PDF-Anhänge.
- Für Tabellen klare Eingabe-/Bearbeitungszustände, verständliche Validierungs- und Speicherfehler.
- Änderungen werden explizit gespeichert; sichtbarer Status «Ungespeicherte Änderungen», «Gespeichert» oder «Speichern fehlgeschlagen».
- Tastaturbedienbarkeit und responsive Mindestunterstützung für übliche Desktop-Browserfenster.

## 5. Fehlerfälle und Einschränkungen

- Nicht unterstützter Browser oder gesperrte Dateiberechtigung: verständliche Anleitung und Import-/Download-Fallback.
- Ungültige, beschädigte oder unbekannte Projektdatei-Version: keine Teilüberschreibung; Fehlermeldung und Möglichkeit, eine Kopie/Backup zu erstellen.
- Konflikt / Datei zwischenzeitlich verändert: Speichern verhindern und erneutes Laden verlangen; keine stille Überschreibung.
- Abgebrochene Speicherung, fehlender Speicherplatz oder nicht erreichbares Netzlaufwerk: Daten im aktuellen Tab erhalten, Fehler anzeigen und erneuten Versuch erlauben.
- Ungültige Zahlen, negative Werte, doppelte BKP-Nummern, ungültige Excel-Spalten und nicht-PDF-Anhänge validieren.
- Browserdaten/IndexedDB können gelöscht werden; dies löscht nicht die Projektdateien, aber die Liste zuletzt geöffneter Dateien.
- Mehrere gleichzeitige Bearbeitende derselben Datei werden nicht unterstützt.

## 6. Akzeptanz- und Verifikationsstrategie

1. App wird als statische Website auf GitHub Pages ausgeliefert; Endnutzer benötigen keine Node.js-Installation.
2. App erzeugt, öffnet und speichert eine Projektdatei mit Projektfeldern, BKP-Daten und mehreren PDFs; nach erneutem Öffnen bleiben sämtliche Daten erhalten.
3. Die fünf zuletzt geöffneten Dateien erscheinen im gleichen Browserprofil und können erneut geöffnet werden; nicht mehr verfügbare Berechtigungen führen zu einer erneuten Dateiauswahl.
4. Ein externer Cloud-/Netzwerk-Request mit Projekt- oder PDF-Daten findet nicht statt.
5. Testfälle für Vergabesumme, KV-Differenz, bezahlte/unbezahlte Rechnungen, offener Betrag, Überzahlung und Projektsummen.
6. Testfälle für mehrere Akontos, Schlussrechnung und Differenz zwischen vereinbartem und fakturiertem Betrag.
7. BKP-Stamm kann per Excel exportiert, verändert, mit Vorschau importiert und validiert werden.
8. PDFs können einzeln geöffnet und gesammelt als ZIP exportiert werden.
9. Geänderte Projektdatei wird vor dem Speichern erkannt; keine stille Überschreibung.
10. Tests, Linting, Produktionsbuild und manuelle Browserprüfung mindestens in Chrome und Edge.

## 7. Vorgeschlagene Implementierungsstruktur

- `src/domain/models.ts` — Typen und Projektformat
- `src/domain/calculations.ts` — reine Finanz-/Summenberechnungen
- `src/persistence/projectArchive.ts` — ZIP-Container, Manifest und Anhänge
- `src/persistence/fileAccess.ts` — Dateiauswahl, Speichern, Berechtigungen und Konflikterkennung
- `src/persistence/recentProjects.ts` — IndexedDB für fünf zuletzt verwendete Handles
- `src/persistence/catalogStore.ts` — lokaler BKP-Stamm
- `src/importExport/bkpWorkbook.ts` — Excel Import/Export
- `src/components/` — Projektübersicht, Kostenmatrix, Abrechnung, Stammverwaltung, Anhänge
- `src/App.tsx`, `src/main.tsx`, `src/styles/` — App-Shell und Styling
- `tests/` — Unit-/Integrationstests für Berechnungen, Import und Persistenz
- `.github/workflows/deploy.yml` — GitHub-Pages-Build/Deployment
- `README.md` — lokaler Entwicklungsstart, Deployment und Datenschutz-/Dateiverhalten

Die genaue Struktur darf sich nach Prüfung der vorhandenen Toolchain ändern; das Repository war zum Spezifikationszeitpunkt leer.
