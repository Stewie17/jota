# Jota, erste Version: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Eine offline nutzbare Web-App, mit der ein Einsteiger in 26 Einheiten die griechische Schrift und die ersten Verse des NT lesen lernt.

**Architecture:** Ein Aufbereitungsskript verbindet freie Textdaten mit selbst geschriebenen Kursinhalten (YAML), prüft beides und erzeugt eine Kursdatei. Die App ist statisch. Sie speichert jede Antwort als Ereignis auf dem Gerät und leitet Wiederholungen und Fortschritt daraus ab. Planer, Lernstand und Oberfläche sind getrennt.

**Tech Stack:** Node.js 26 LTS, TypeScript, Svelte 5, Vite 8, vite-plugin-pwa 2, ts-fsrs 6 (Wiederholungsplaner), idb 8, zod, yaml, Vitest 5, Playwright, Schrift `@fontsource/gentium-plus` (OFL)

**Spec:** [2026-12-29-bibelgriechisch-lernapp-design.md](../specs/2026-12-29-bibelgriechisch-lernapp-design.md)

## Global Constraints

- App-Name "Jota", Untertitel "Bibelgriechisch in kleinen Schritten". Alle sichtbaren Texte auf Deutsch, Anrede "du".
- Keine Konten, keine Nutzungsmessung, keine Netzaufrufe zur Laufzeit außer dem Laden der App selbst.
- Höchstens 5 neue Wörter je Einheit; ein neues Thema je Einheit.
- Keine Tagesserien, keine verlierbaren Punkte, keine Lerntypen.
- Deutungsfragen werden nie als richtig oder falsch bewertet.
- Nichts aus dem Lehrbuch, der CSV-Bibel oder deren Lexikon übernehmen; Lektionsnummern und Links sind erlaubt.
- Was die Prüfschritte 2 und 3 der Spec nicht bestanden hat, erscheint nicht in der App. Was kein Mensch geprüft hat, ist gekennzeichnet.
- Muss auf Android, iPhone und PC laufen, ab 360 px Breite.
- Installation von Node.js und Hochladen ins Netz jeweils erst nach Zustimmung des Nutzers.

## Review Focus

1. **App mitten in einer Einheit geschlossen:** Beim nächsten Öffnen geht es beim selben Teil weiter, keine Antwort fehlt. → Task 4, Task 7
2. **Browser löscht den Speicher (vor allem iPhone ohne Installation):** Die App bittet um dauerhaften Speicher und erinnert auch dann an die Sicherung, wenn noch nie gesichert wurde. → Task 5
3. **Reise oder Zeitumstellung:** kein Tag doppelt, keine negativen Abstände, keine verlorene Einheit. → Task 3
4. **App-Update während einer Einheit:** kein Neuladen, bevor die Einheit verlassen ist. → Task 10
5. **Sicherung enthält Inhalte, die es nicht mehr gibt, oder stammt aus neuerer Version:** Unbekanntes wird ignoriert, neuere Formate werden verständlich abgelehnt; der vorhandene Stand bleibt. → Task 5

## Dateien

```
data/sources.json            Quellen mit fester Version und Prüfsumme
data/raw/                    geladene Quellen (nicht in git)
scripts/fetch-sources.ts     lädt und prüft Quellen
scripts/build-course.ts      erzeugt src/generated/course.json
scripts/review-export.ts     Lesefassung für Gegenleser
scripts/lib/                 nestle.ts, tbesg.ts, elberfelder.ts, morph.ts, validate.ts
content/words.yaml           100 Wörter
content/units/u01..u26.yaml  Einheiten
content/final-test.yaml      10 zurückgehaltene Versteile
src/lib/course.ts            Typen und Zugriff auf Kursdaten
src/lib/scheduler.ts         was heute drankommt
src/lib/store.ts             Ereignisse auf dem Gerät
src/lib/backup.ts            Sicherung
src/lib/progress.ts          Fortschritt
src/lib/session.ts           Ablauf einer Einheit
src/ui/                      Bildschirme und Übungen
e2e/                         Durchlauf im Browser
```

---

### Task 1: Projektgerüst und Textquellen

**Files:** Create: `package.json`, `tsconfig.json`, `vite.config.ts`, `.gitignore`, `data/sources.json`, `scripts/fetch-sources.ts`, `scripts/lib/{nestle,tbesg,elberfelder}.ts` · Test: `tests/sources.test.ts`

**Interfaces – Produces:**
```ts
interface Token { ref: string; index: number; text: string; morph: string; strong: number; lemma: string } // index ab 1
parseNestle(csv: string): Token[]
parseTbesg(txt: string): Map<number, { lemma: string; gloss: string }>
parseElberfelder(vpl: string): Map<string, string>   // Schlüssel wie Nestle: "John 10:30"
```

- [ ] **Step 1:** Nutzer um Zustimmung zur Installation von Node.js 26 LTS bitten, dann installieren. Prüfen: `node -v` zeigt `v26.x`.
- [ ] **Step 2:** `git init`, Gerüst anlegen. Skripte: `dev`, `build`, `test`, `e2e`, `sources`, `course`, `review:export`. `vite.config.ts` mit `base: './'`.
- [ ] **Step 3:** `data/sources.json` mit URL, sha256, Lizenz und Quellenvermerk je Quelle:
  - Nestle 1904: `biblicalhumanities/Nestle1904`, Commit `713f28a3b7d4d66132f5aa809fa223fe79762e5d`, `morph/Nestle1904.csv` (Formbestimmung CC0)
  - TBESG: `STEPBible/STEPBible-Data`, Commit `5de0a47f35f0fc13dfe1430d104e5db8a4285f9c`, Ordner `Lexicons` (CC BY 4.0, "STEP Bible", www.STEPBible.org)
  - Elberfelder 1905: `https://ebible.org/Scriptures/deuelo_vpl.zip`, darin `deuelo_vpl.txt` (gemeinfrei laut eBible.org)

  Den Rechtevermerk des Nestle-Grundtexts (`xhtml/` im Repo) lesen und in `sources.json` festhalten; spricht er gegen die Nutzung, anhalten und den Nutzer fragen. Weicht eine Prüfsumme später ab, bricht `fetch-sources` mit Quellenname ab.
- [ ] **Step 4: Failing test**
```ts
test('Nestle vollständig', () => {
  expect(tokens.length).toBe(137779)
  expect(new Set(tokens.map(t => t.ref)).size).toBe(7943)
})
test('Strong ohne Zeitform-Zusatz, Zeilenende bereinigt', () => {
  const t = verse('John 10:30')
  expect(t.map(x => x.text).join(' ')).toBe('ἐγὼ καὶ ὁ Πατὴρ ἕν ἐσμεν.')
  expect(t[5]).toMatchObject({ index: 6, strong: 1510, lemma: 'εἰμί', morph: 'V-PAI-1P' }) // Quelle: "1510&5719"
})
test('Lexikon', () => expect(tbesg.get(26)).toEqual({ lemma: 'ἀγάπη', gloss: 'love' }))
test('Elberfelder', () => expect(elb.get('John 10:30')).toBe('Ich und der Vater sind eins.')) // Quelle: "JOH 10:30"
```
- [ ] **Step 5:** `npm run sources && npx vitest run tests/sources.test.ts` → FAIL (Parser fehlen).
- [ ] **Step 6:** Parser umsetzen. Nestle: tabgetrennt, BOM und `\r` entfernen. TBESG: Datenzeilen beginnen mit `G` und vier Ziffern; bei mehreren Zeilen je Nummer gilt die erste. Buchkürzel der Elberfelder für alle 27 Bücher auf Nestle-Kürzel abbilden.
- [ ] **Step 7:** Test → PASS. Commit `Projektgerüst und Textquellen`.

### Task 2: Kursformat, Formen in Klartext und Prüfung

**Files:** Create: `scripts/lib/{morph,validate}.ts`, `scripts/build-course.ts`, `src/lib/course.ts` · Test: `tests/morph.test.ts`, `tests/validate.test.ts`

**Interfaces – Consumes:** Parser aus Task 1. **Produces:**
```ts
type UnitId = `u${string}`                     // u01..u26
type ItemId = `letter:${string}` | `word:${string}` | `form:${string}`
type Part = 'review' | 'discover' | 'practice' | 'read'
interface Check { lexicon: boolean; data: boolean; second: { source: string; date: string } | null; human: string | null }
interface Word { lemma: string; strong: number; de: string[]; hint?: string; count: number; check: Check }
interface Passage { ref: string; from: number; to: number; tokens: Token[]; de: string; verseDe: string; help: number[] } // help: Token-Nummern mit eingeblendeter Bedeutung
type Exercise =
  | { kind: 'letterSound'; item: ItemId; options: string[]; answer: string }
  | { kind: 'recall'; item: ItemId }
  | { kind: 'form'; item: ItemId; passage: Passage; token: number; options: string[]; answer: string; why: string }
  | { kind: 'refersTo'; item: ItemId; passage: Passage; token: number; answerToken: number; why: string }
  | { kind: 'understand'; item: ItemId; passage: Passage }
type Question =
  | { kind: 'observe'; text: string; options: string[]; answer: string; why: string }
  | { kind: 'interpret'; text: string; hints: string[] }   // hat bewusst kein Feld für eine Lösung
interface Unit { id: UnitId; stage: 1 | 2; title: string; bookLesson: number[]; intro: string; newItems: ItemId[];
  exercises: Exercise[]; reading: Passage | null; question: Question | null; check: Check }
interface Course { version: string; words: Word[]; units: Unit[]; finalTest: Passage[]; readable: string[][]; totalTokens: number }
describeMorph(code: string): string
validate(course: Course, tokens: Token[]): string[]    // leere Liste = in Ordnung
```
In YAML steht bei Versteilen nur `ref`, `from`, `to`, `de` und bei Bedarf `help`; griechischer Text und Formen kommen immer aus den Daten. `readable` enthält je Vers, der nur aus den 100 Kurswörtern und Eigennamen besteht, die Liste seiner Kurswörter.

- [ ] **Step 1: Failing tests**
```ts
test.each([
  ['N-GSM', 'Nomen, Genitiv, Einzahl, männlich'],
  ['V-PAI-3S', 'Verb, Gegenwart, aktiv, Aussageform, 3. Person Einzahl'],
  ['T-NSM', 'Artikel, Nominativ, Einzahl, männlich'],
  ['P-1NS', 'Personalpronomen, 1. Person, Nominativ, Einzahl'],
  ['PREP', 'Präposition'],
])('%s', (c, d) => expect(describeMorph(c)).toBe(d))
test('jeder Code im NT wird erklärt', () => { for (const c of new Set(tokens.map(t => t.morph))) expect(() => describeMorph(c)).not.toThrow() })

// validate meldet je einen Fehler mit Einheit und Stelle:
test('mehr als 5 neue Wörter')
test('Übungslösung fehlt in den Auswahlmöglichkeiten')
test('Formangabe widerspricht den Nestle-Daten')
test('Versteil enthält Wort, das weder gelernt noch Eigenname noch als Hilfe markiert ist')
test('Check.second fehlt oder lexicon/data ist false')
test('Vers des Abschlusstests kommt in einer Einheit vor')
test('Versteil des Abschlusstests ist wortgleich mit einem Versteil einer Einheit') // z. B. Mt 5,3 und 5,10
```
Jeder Validierungstest verändert eine gültige Mini-Kursdatei an genau einer Stelle und erwartet genau eine Meldung.
- [ ] **Step 2:** `npx vitest run tests/morph.test.ts tests/validate.test.ts` → FAIL.
- [ ] **Step 3:** Umsetzen; YAML mit zod einlesen. `npm run course` schreibt `src/generated/course.json` und endet bei Meldungen mit Fehlercode. Unbekannte Formcodes brechen ab.
- [ ] **Step 4:** Tests → PASS. Commit `Kursformat und Prüfung`.

### Task 3: Wiederholungsplaner

**Files:** Create: `src/lib/scheduler.ts` · Test: `tests/scheduler.test.ts`

**Interfaces – Produces:**
```ts
type Rating = 'again' | 'hard' | 'good'
type LearnEvent = { id: string; at: string } & (            // at: ISO in UTC
  | { type: 'answer'; item: ItemId; rating: Rating }
  | { type: 'partDone'; unit: UnitId; part: Part }
  | { type: 'finalTest'; ref: string; understood: boolean }
  | { type: 'backup' })
interface DayPlan { mode: 'normal' | 'catchup'; reviews: ItemId[]; nextUnit: UnitId | null; minutes: number }
planDay(events: LearnEvent[], units: Unit[], now: Date): DayPlan
const DAILY_REVIEWS = 40
```
Regeln: `ts-fsrs` mit Zielbehalten 0,9. Älteste fällige zuerst. Mehr als 40 fällig → `catchup`: 40 Wiederholungen, `nextUnit: null`. Nur wenn an diesem lokalen Kalendertag noch keine Einheit abgeschlossen wurde, ist `nextUnit` gesetzt; die freiwillige weitere Einheit bietet die Oberfläche über `extraUnit(events, units): UnitId | null` an. Bereits am selben Tag geleistete Wiederholungen zählen auf die 40.

- [ ] **Step 1: Failing tests**
```ts
test('leerer Stand → u01, keine Wiederholungen')
test('gewusst → Abstand wächst mit jeder richtigen Antwort')
test('nicht gewusst → spätestens am nächsten Tag wieder fällig')
test('100 fällige → catchup mit 40, nextUnit null; nach drei Tagen mit richtigen Antworten wieder normal')
test('heute schon eine Einheit fertig → nextUnit null, extraUnit u02')
test('30 Wiederholungen heute erledigt → höchstens 10 weitere')
test('Zeitumstellung 28.03.2027 Europe/Berlin: 23:30 und 00:30 sind zwei Kalendertage, kein Abstand negativ')
test('Uhr springt zurück (Reise nach Westen): kein Fehler, kein Eintrag verloren')
test('Reihenfolge der Ereignisse in der Liste ändert das Ergebnis nicht')
```
- [ ] **Step 2:** `npx vitest run tests/scheduler.test.ts` → FAIL.
- [ ] **Step 3:** Umsetzen: Ereignisse nach `at`, dann `id` sortieren und durch `ts-fsrs` spielen; Zufallsstreuung (fuzz) aus. `minutes` = Wiederholungen × 9 s + 14 min, falls neue Einheit, aufgerundet.
- [ ] **Step 4:** Tests → PASS. Commit `Wiederholungsplaner`.

### Task 4: Lernstand auf dem Gerät und Ablauf einer Einheit

**Files:** Create: `src/lib/store.ts`, `src/lib/session.ts` · Test: `tests/store.test.ts`, `tests/session.test.ts` (mit `fake-indexeddb`)

**Interfaces – Consumes:** `LearnEvent`, `Unit`. **Produces:**
```ts
openStore(): Promise<Store>
interface Store { all(): Promise<LearnEvent[]>; add(e: NewEvent): Promise<void>; replaceAll(e: LearnEvent[]): Promise<void>;
  note(ref: string): Promise<string>; setNote(ref: string, text: string): Promise<void>; notes(): Promise<Record<string, string>> }
type NewEvent = LearnEvent ohne id und at     // beides setzt der Store
nextStep(unit: Unit, reviews: ItemId[], events: LearnEvent[], now: Date): { part: Part; index: number } | 'finished'
```
- [ ] **Step 1: Failing tests**
```ts
test('Antwort ist nach erneutem Öffnen noch da')
test('replaceAll ist ganz oder gar nicht: bricht es ab, bleibt der alte Stand')
test('zwei offene Tabs schreiben: beide Antworten bleiben')
test('nach 3 von 8 Übungen geschlossen → nextStep = { part: "practice", index: 3 }')
test('Teil ohne Inhalt (keine Wiederholungen) wird übersprungen')
```
- [ ] **Step 2:** Tests → FAIL. **Step 3:** Umsetzen, Speichern vor dem Anzeigen der Rückmeldung. **Step 4:** Tests → PASS. Commit `Lernstand und Ablauf`.

### Task 5: Sicherung

**Files:** Create: `src/lib/backup.ts` · Test: `tests/backup.test.ts`

**Interfaces – Consumes:** `Store`. **Produces:**
```ts
interface BackupFile { app: 'jota'; format: 1; savedAt: string; events: LearnEvent[]; notes: Record<string, string> }
exportBackup(store: Store, now: Date): Promise<{ name: string; json: string }>   // jota-sicherung-2027-01-05.json
readBackup(json: string): { ok: true; file: BackupFile; summary: Summary } | { ok: false; message: string }
interface Summary { lastActivity: string | null; answers: number; unitsDone: number }
backupDue(events: LearnEvent[], now: Date): boolean
```
- [ ] **Step 1: Failing tests**
```ts
test('Export, dann Import auf leerem Gerät → gleiche Ereignisse, Notizen und gleicher planDay')
test('abgeschnittene Datei → ok false, Stand unverändert')
test('fremde JSON-Datei → "Das ist keine Jota-Sicherung."')
test('format 2 → "Diese Sicherung stammt aus einer neueren Version von Jota. Bitte aktualisiere die App."')
test('Ereignis zu nicht mehr vorhandenem Wort → Import klappt, planDay ignoriert es')
test('backupDue: 7 Tage nach letzter Sicherung; ohne Sicherung 7 Tage nach erster Antwort; leerer Stand nie')
```
- [ ] **Step 2:** → FAIL. **Step 3:** Umsetzen; beim ersten Speichern `navigator.storage.persist()` anfragen. **Step 4:** → PASS. Commit `Sicherung`.

### Task 6: Aussehen abstimmen

**Files:** Create: `docs/design/` (Entwürfe)

- [ ] **Step 1:** Mit dem Skill `frontend-design` zwei unterschiedliche Entwürfe für **Heute**, **Einheit** und **Vers** in 390 px und 1280 px Breite erstellen, hell und dunkel. Griechischer Text mindestens 24 px, Symbol aus dem Buchstaben ι.
- [ ] **Step 2:** Dem Nutzer zeigen und eine Richtung wählen lassen. **Ohne Auswahl nicht mit Task 7 beginnen.**
- [ ] **Step 3:** Farben, Schriftgrößen und Abstände als CSS-Variablen in `src/ui/theme.css` festhalten. Commit `Gestaltung festgelegt`.

### Task 7: Lerneinheit in der Oberfläche

**Files:** Create: `src/main.ts`, `src/ui/{App,Today,UnitView,PassageView,WordSheet}.svelte`, `src/ui/exercises/{LetterSound,Recall,Form,RefersTo,Understand}.svelte`, `src/ui/QuestionView.svelte` · Test: `e2e/unit.spec.ts` mit kleiner Testkursdatei `e2e/fixtures/course.json`

**Interfaces – Consumes:** `planDay`, `extraUnit`, `nextStep`, `Store`, `Course`.

- [ ] **Step 1: Failing e2e-Tests** (Playwright, 390 × 844 und 1280 × 800)
```ts
test('Heute zeigt Dauer und startet die Einheit; alle vier Teile bis "Geschafft"')
test('Recall: Lösung erst nach "Lösung zeigen"; Knöpfe "Nicht gewusst", "Schwer", "Gewusst"')
test('falsche Auswahl zeigt den Grund (why) und die richtige Antwort')
test('Wort antippen zeigt Grundform, Bedeutung, Form in Klartext, Strong-Nummer')
test('Deutungsfrage: Notiz schreiben, Hinweise ansehen, nirgends "richtig" oder "falsch"')
test('Seite mitten in der Übung neu laden → gleiche Übung')
test('catchup zeigt "Heute nur Wiederholung" ohne Vorwurf')
test('ungeprüfter Inhalt trägt "Noch nicht von einem Menschen gegengelesen"')
test('Bedienung per Tastatur; bei 360 px kein seitliches Scrollen')
```
- [ ] **Step 2:** `npx playwright test e2e/unit.spec.ts` → FAIL.
- [ ] **Step 3:** Umsetzen. Auswahlübung richtig = `good`, falsch = `again`. Bei `Recall` und `Understand` entsprechen die drei Knöpfe `again`, `hard`, `good`. Neues zuerst drei Übungen am Stück, dann mit Bekanntem gemischt. Griechisch mit `lang="grc"`. Adressen per `#/…`.
- [ ] **Step 4:** → PASS. Commit `Lerneinheit`.

### Task 8: Fortschritt, Nachschlagen, Einstellungen

**Files:** Create: `src/lib/progress.ts`, `src/ui/{Progress,Lookup,Settings,FinalTest}.svelte` · Test: `tests/progress.test.ts`, `e2e/screens.spec.ts`

**Interfaces – Produces:**
```ts
progress(events: LearnEvent[], course: Course): { knownWords: number; readableVerses: number; textShare: number } // textShare 0..1
```
Ein Wort gilt als gelernt, wenn seine letzte Antwort `hard` oder `good` war.

- [ ] **Step 1: Failing tests**
```ts
test('nur ὁ und καί gelernt → textShare = (19783 + 8978) / 137779')
test('Vers zählt als lesbar, wenn alle seine Kurswörter gelernt sind')
test('letzte Antwort "again" → Wort zählt nicht mehr')
// e2e
test('Sicherung speichern, Stand löschen, einlesen → gleicher Fortschritt; vorher Vergleich beider Stände und Rückfrage')
test('Abschlusstest erst nach u26: 10 Versteile, kein Antippen, Selbsteinschätzung, Ergebnis "x von 10"')
test('Nachschlagen zeigt nur Gelerntes; Quellenangaben nennen alle Einträge aus sources.json')
test('Schriftgröße ändern wirkt sofort und bleibt nach Neuladen')
```
- [ ] **Step 2:** → FAIL. **Step 3:** Umsetzen. CSV-Link über `csvUrl(ref: string): string | null` in `src/lib/course.ts`, zunächst immer `null` (kein Link sichtbar), bis der Nutzer Linkaufbau und Nutzungsregeln auf csv-bibel.de im Browser geprüft hat. **Step 4:** → PASS. Commit `Fortschritt und Einstellungen`.

### Task 9: Kursinhalte

**Files:** Create: `content/words.yaml`, `content/units/u01..u26.yaml`, `content/final-test.yaml`, `scripts/review-export.ts`

**Consumes:** Format und `validate` aus Task 2.

Schrift (Lehrbuch-Lektion 1 und 2), geübt an NT-Namen und Wörtern:

| Einheit | Thema |
|---|---|
| u01 | α β γ δ ε |
| u02 | ζ η θ ι κ |
| u03 | λ μ ν ξ ο π |
| u04 | ρ σ/ς τ υ |
| u05 | φ χ ψ ω, Doppellaute |
| u06 | Hauchzeichen, Akzente, Satzzeichen, Großbuchstaben |

Erste Verse (die 100 häufigsten Grundwörter ohne Eigennamen):

| Einheit | Thema | Neue Wörter | Lektion |
|---|---|---|---|
| u07 | Artikel und Nominativ, männlich | ὁ, θεός, λόγος, κύριος, καί | 3 |
| u08 | "ist" und "sind" | εἰμί, οὗτος, υἱός, ἄνθρωπος, οὐ | 9 |
| u09 | Nominativ weiblich und sächlich | βασιλεία, ἁμαρτία, ἔργον, πνεῦμα, δέ | 8, 10 |
| u10 | "sein" ganz; ich und du | ἐγώ, σύ, εἷς, πατήρ, ὅτι | 9, 15 |
| u11 | Akkusativ männlich | νόμος, κόσμος, ἄγγελος, ἔχω, γάρ | 3 |
| u12 | Akkusativ weiblich und sächlich | δόξα, γῆ, ὄνομα, λαμβάνω, ἀλλά | 8, 10 |
| u13 | Genitiv Einzahl | αὐτός, οὐρανός, ἀδελφός, μαθητής, ὡς | 3, 13 |
| u14 | Genitiv Mehrzahl | πᾶς, ἅγιος, ὄχλος, ἔθνος, ἤ | 3, 14 |
| u15 | Gegenwart: er, sie, es | λέγω, ποιέω, ἀκούω, πιστεύω, οὖν | 5, 6 |
| u16 | Gegenwart: sie (Mehrzahl) | λαλέω, γινώσκω, γράφω, εὑρίσκω, οἶδα | 5, 6 |
| u17 | Dativ | δίδωμι, ἀνήρ, γυνή, χείρ, τότε | 4 |
| u18 | ἐν mit Dativ | ἐν, καρδία, ἡμέρα, χάρις, καθώς | 4 |
| u19 | ἐκ und ἀπό mit Genitiv | ἐκ, ἀπό, πίστις, πόλις, ἐκεῖνος | 4 |
| u20 | εἰς und πρός mit Akkusativ | εἰς, πρός, ἔρχομαι, εἰσέρχομαι, ἐξέρχομαι | 4, 7 |
| u21 | Präpositionen mit zwei Fällen | διά, μετά, κατά, περί, ὑπό | 7 |
| u22 | Präpositionen mit drei Fällen | ἐπί, παρά, μέγας, πολύς, πρῶτος | 9 |
| u23 | Fragen | τίς, τὶς, εἰ, ἀποκρίνομαι, οὐδείς | 26 |
| u24 | "der, welcher" | ὅς, ἑαυτοῦ, θέλω, δύναμαι, ἐσθίω | 38 |
| u25 | Nebensätze erkennen | μή, ἵνα, ἐάν, ἄν, ὁράω | 17, 55 |
| u26 | Rückblick und kleine Wörter | γίνομαι, οὕτω, τέ, μέν, ἄλλος | – |

- [ ] **Step 1: Failing test** `tests/content.test.ts`: genau 26 Einheiten; die Wörter aus u07 bis u26 sind genau die 100 häufigsten Grundwörter ohne großgeschriebene; jede Einheit ab u07 hat ein `reading`; `validate` liefert `[]`; Abschlusstest hat 10 Versteile. → FAIL.
- [ ] **Step 2:** `words.yaml`: 1 bis 3 deutsche Bedeutungen in eigenen Worten, je gegen TBESG verglichen (`lexicon: true`). Bei Präpositionen Bedeutung je Fall.
- [ ] **Step 3:** u01 bis u06 schreiben. Aussprache: deutsche Schulaussprache mit deutschen Beispielwörtern.
- [ ] **Step 4:** u07 bis u16 schreiben, je 6 bis 10 Übungen, ein Versteil, eine Frage. Kandidaten: Versteile aus Kurswörtern und Eigennamen mit Verben nur in der Gegenwart, 3. Person, oder Formen von εἰμί (vorab gezählt: 289, davon 89 verschiedene mit Verb). Gesetzt sind Joh 10,30 in u10 und 1 Kor 3,23 in u13. Namenslisten sind ausgeschlossen.
- [ ] **Step 5:** u17 bis u26 ebenso, darunter Joh 17,16 in u19 und Gal 3,26 in u21. Seltene Wörter höchstens eins je Versteil, als Hilfe markiert.
- [ ] **Step 6:** `final-test.yaml` mit 10 Versteilen aus mindestens 5 Büchern, 4 bis 10 Wörter lang.
- [ ] **Step 7: Zweite Prüfung** in einem getrennten Durchgang ohne Blick auf die Entstehung: jede Übersetzung gegen die Elberfelder 1905, jede Grammatikaussage gegen eine nachlesbare Quelle, Fundstelle in `second.source`. Deutungshinweise: Wo Ausleger sich unterscheiden, stehen die wichtigsten Möglichkeiten nebeneinander. Fehler beheben, dann erst `second` setzen.
- [ ] **Step 8:** `npm run course && npx vitest run tests/content.test.ts` → PASS.
- [ ] **Step 9:** `npm run review:export` erzeugt `docs/gegenlesen/jota-etappe-1-2.md`: jede Einheit mit Text, Bedeutungen, Lösungen und Platz für Anmerkungen, ohne Technik. Commit `Kursinhalte Etappe 1 und 2`.

### Task 10: Installierbar und offline

**Files:** Modify: `vite.config.ts` · Create: `public/icons/`, `src/lib/update.ts` · Test: `e2e/offline.spec.ts`

- [ ] **Step 1: Failing e2e-Tests** gegen `npm run build && npx vite preview`
```ts
test('einmal geladen, dann offline: Neustart und ganze Einheit funktionieren, griechische Schrift geladen')
test('neue Version während einer Einheit: kein Neuladen; danach Hinweis "Neue Version verfügbar"')
test('keine Anfrage an fremde Adressen während einer Einheit')
```
- [ ] **Step 2:** → FAIL. **Step 3:** `vite-plugin-pwa` mit `registerType: 'prompt'`, alle Dateien samt Kurs und Schrift vorab speichern, Manifest `name: "Jota – Bibelgriechisch in kleinen Schritten"`, `short_name: "Jota"`, `lang: "de"`, `display: "standalone"`. **Step 4:** → PASS. Commit `Installierbar und offline`.

### Task 11: Abnahme

- [ ] **Step 1:** `npm test && npm run build && npm run e2e` → alles grün. Ein e2e-Durchlauf spielt alle 26 echten Einheiten in Handy- und PC-Größe bis zum Abschlusstest durch.
- [ ] **Step 2:** Dem Nutzer eine https-Adresse vorschlagen (z. B. GitHub Pages: öffentlich, nur Kursinhalte) und **auf Zustimmung warten**. Danach hochladen.
- [ ] **Step 3:** Der Nutzer prüft am eigenen Handy: installieren, Flugmodus, u01 lernen, Sicherung am PC einlesen.
- [ ] **Step 4:** `README.md`: starten, Inhalte ändern, Korrekturen des Gegenlesers eintragen (`check.human`), veröffentlichen, Quellen und Rechte. Commit `Erste Version`.
