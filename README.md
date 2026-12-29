# Jota

Bibelgriechisch in kleinen Schritten: eine Web-App für Einsteiger, die das Neue Testament auf Griechisch lesen lernen wollen. Etwa 20 Minuten am Tag, am Handy oder PC, ohne Server und ohne Anmeldung. Der Lernstand liegt nur auf dem Gerät.

Diese Version enthält die Etappen 1 und 2 von 6: Schrift, 100 häufige Wörter, die vier Fälle, Gegenwart und Präpositionen (26 Einheiten).

- Konzept: [docs/superpowers/specs/2026-12-29-bibelgriechisch-lernapp-design.md](docs/superpowers/specs/2026-12-29-bibelgriechisch-lernapp-design.md)
- Zum Gegenlesen: [docs/gegenlesen/jota-etappe-1-2.md](docs/gegenlesen/jota-etappe-1-2.md)

## Starten

Voraussetzung: Node.js 26.

```bash
npm install
npm run dev
```

| Befehl | Zweck |
|---|---|
| `npm run sources` | Textquellen laden und Prüfsummen vergleichen (nur zum Ändern der Inhalte nötig) |
| `npm run course` | Inhalte prüfen und den Kurs erzeugen |
| `npm test` | Tests für Logik und Inhalte (braucht die Textquellen) |
| `npm run e2e` | Tests im Browser, auch offline und alle 26 Einheiten (einmalig vorher `npx playwright install chromium`) |
| `npm run check` | Typprüfung |
| `npm run build` | fertige App nach `dist/` |
| `npm run review:export` | Dokument zum Gegenlesen erzeugen |

## Inhalte ändern

Alles steht in `content/`: Buchstaben, Wörter, Eigennamen, je eine Datei pro Einheit und der Abschlusstest. Griechischer Text wird nie abgetippt, sondern über Vers und Wortnummern angegeben, zum Beispiel `{ ref: "John 10:30", from: 1, to: 6, de: "…" }`. Danach `npm run course`: Falsche Formangaben, noch nicht gelernte Wörter und fehlende Prüfungen verhindern, dass ein Kurs entsteht.

`node scripts/candidates.ts <Datei>` schlägt passende Versteile vor. Die Datei enthält je Einheit ab u07 eine Liste neuer Wörter als JSON.

## Korrekturen beim Gegenlesen

1. Korrektur in der Datei unter `content/` eintragen.
2. Ist eine ganze Einheit gegengelesen, unter `check:` den Namen ergänzen: `human: "Name"`. Bei einzelnen Wörtern steht `human` direkt am Wort.
3. `npm run course` und `npm run review:export` ausführen.

Bis dahin zeigt die App „Noch nicht von einem Menschen gegengelesen“.

## Veröffentlichen

Jota liegt unter https://stewie17.github.io/jota/. `npm run deploy` baut den gespeicherten Stand und lädt ihn dorthin (vorher `npm test` und `npm run e2e`).

`dist/` ist eine reine Dateisammlung und läuft auf jedem Webspace mit https. Ohne https lässt sich Jota nicht installieren und nicht offline nutzen.

## Quellen und Rechte

| Quelle | Verwendung | Rechte |
|---|---|---|
| Nestle 1904 (Transkription Diego Renato dos Santos, Morphologie Ulrik Sandborg-Petersen) | griechischer Text, Grundformen, Formangaben | Text gemeinfrei, Morphologie CC0 |
| TBESG, STEPBible (Tyndale House, Cambridge) | Vergleich der Bedeutungen | CC BY 4.0 |
| Elberfelder 1905 (eBible.org) | deutscher Vers zum Vergleich | gemeinfrei |
| Gentium Plus, Fira Sans | Schriften | SIL Open Font License |

Übersetzungen, Erklärungen und Übungen sind eigens für Jota geschrieben. Die Lektionsnummern verweisen auf „Bibelgriechisch leicht gemacht“ (Häußer/Haubeck), übernommen ist daraus nichts.
