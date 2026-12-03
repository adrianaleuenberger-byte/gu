# GU Bauplanung

Statische Browser-App zur Planung und Überwachung von GU-/TU-Bauprojekten.

## Datenschutz und Dateien

Die veröffentlichte App lädt nur die statischen Programmdateien. Projekt- und PDF-Inhalte sollen lokal in Projektdateien liegen und werden nicht an GitHub oder einen App-Server gesendet. Die Anwendung ist noch im Aufbau; Dateiverwaltung und Projektfunktionen sind noch nicht implementiert.

## Entwicklung

Node.js wird nur zum Entwickeln und Erstellen der App benötigt, nicht auf den Geschäftscomputern, auf denen die fertige Website im Browser läuft.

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

Die GitHub-Actions-Workflowdatei baut die statische Website und veröffentlicht sie bei Pushes auf `main`. In den Repository-Einstellungen muss unter **Settings → Pages → Build and deployment → Source** die Quelle **GitHub Actions** gewählt sein. Die Vite-Basis ist auf das Repository `/gu/` eingestellt.
