# Konzept: Jota – Bibelgriechisch in kleinen Schritten

Stand: 29.12.2026 · Status: vom Nutzer freigegeben am 29.12.2026 · Name der App: Jota [Nutzer]

Markierung: **[Nutzer]** = vom Nutzer entschieden · **[Vorschlag]** = Festlegung von Claude, kann geändert werden

## 1. Worum es geht

**[Nutzer]** Eine Web-App, mit der ein Einsteiger das Griechisch des Neuen Testaments (Koine) lernt. Der erste Lernende ist der Nutzer selbst. Er will Verse selbst lesen und darauf aufbauend auslegen (Exegese und Hermeneutik). Lernziele sollen einfach und schnell erreicht werden, die Methode soll dem Stand der Lernforschung entsprechen.

**[Nutzer]** Rahmen: eigenständiger Kurs, etwa 20 Minuten am Tag, vor allem am Handy, auch am PC nutzbar, ohne Server.

### Ziele
1. **Lesen:** einen NT-Vers auf Griechisch lesen, die Formen erkennen, den Satz verstehen.
2. **Auslegen:** am Grundtext begründen, was ein Vers sagt.
3. Nach jeder Einheit ist ein sichtbarer Fortschritt an echtem Bibeltext da; in Etappe 1 sind das Namen und Wörter aus dem NT.

Maßstab für das Leseziel nach Etappe 5 ist das Niveau des Lehrbuchs "Bibelgriechisch leicht gemacht": mittelschwere NT-Texte mit Wörterbuch selbstständig übersetzen.

### Nicht-Ziele
- klassisches Griechisch (Homer, Platon), Hebräisch, Septuaginta
- Griechisch sprechen oder selbst schreiben
- Benutzerkonten, Server, automatischer Abgleich zwischen Geräten
- App-Store-Version

### Was das Projekt scheitern ließe
- Punkte sammeln ohne echte Lesefähigkeit
- ein Wiederholungsberg, der nach einer Pause erdrückt
- fehlerhafte Wortbedeutungen oder Grammatik, die sich einprägen
- eine App, die Lehrmeinungen als sprachliche Tatsachen ausgibt
- übernommene geschützte Inhalte

## 2. Ansätze

| | A) Web-App ohne Server | B) Web-App mit Konto und Abgleich | C) App-Store-App |
|---|---|---|---|
| Lernstand | auf dem Gerät | zusätzlich auf einem Server | auf dem Gerät |
| Vorteil | wenig Aufwand, privat, offline | Handy und PC automatisch gleich | tiefere Geräteanbindung |
| Nachteil | Übertragen und Sichern per Datei | Anmeldung, Datenschutz, Pflege | deutlich mehr Aufwand ohne Gewinn fürs Ziel |

**[Nutzer]** Gewählt: **A**. Grund: Gelernt wird vor allem am Handy, der Kurs wird schneller fertig.

Ebenfalls entschieden **[Nutzer]**: eigenständiger Kurs statt Begleiter zum Lehrbuch. Die App nennt nur, zu welcher Buchlektion ein Thema passt.

## 3. Lernforschung und was sie hier bedeutet

| Prinzip | Umsetzung in der App | Beleglage |
|---|---|---|
| Aktives Abrufen | erst antworten, dann Lösung sehen; kein bloßes Durchlesen von Listen | hoch: Dunlosky u. a. 2013 |
| Verteiltes Wiederholen | jedes Wort und jede Form kommt in wachsenden Abständen wieder | hoch: Dunlosky u. a. 2013; für Fremdsprachen Kim & Webb 2022 (98 Effektstärken, mittlerer bis großer Effekt) |
| Gemischtes Üben | neue Formen werden mit ähnlichen, bekannten gemischt, nach kurzer Einführung am Stück | überwiegend positiv, aber uneinheitlich: Nakata & Suzuki 2019; Arbeiten zu Mischformen |
| Kleine Schritte | pro Einheit ein neues Thema und höchstens 5 neue Wörter | allgemein anerkannt, hier nicht eigens nachrecherchiert |
| Sofortige, erklärende Rückmeldung | bei Fehlern kurz zeigen, woran man die richtige Form erkennt | wie oben |
| Lernen am Ziel | geübt wird an echten Versen, nicht an Kunstsätzen | wie oben |

Bewusst **nicht** verwendet: Lerntypen (visuell, auditiv usw.), Druck durch Tagesserien oder verlierbare Punkte.

## 4. Was die Textdaten zeigen

Eigene Auszählung von Nestle 1904 (137.779 Wörter, 5.401 Grundwörter, 7.943 Verse):

| Häufigste Wörter | Anteil am Text | Verse ganz bekannt* | Verse mit höchstens 1 unbekannten Wort* |
|---|---|---|---|
| 100 | 66 % | 65 | 318 |
| 150 | 71 % | 171 | 643 |
| 300 | 80 % | 603 | 1.811 |
| 500 | 85 % | 1.292 | 3.028 |
| 1.124 (ab 10 Vorkommen) | 92 % | – | – |

*Großgeschriebene Grundwörter (vor allem Eigennamen) zählen als bekannt.

**Folgen:**
- Nach Häufigkeit zu lernen lohnt sich früh.
- Unter den ersten ganzen Versen sind viele Namenslisten (z. B. Lk 3). Eine Vorauswahl von Hand ist nötig.
- Am Anfang nutzt der Kurs deshalb auch **Versteile** und Verse mit antippbaren Hilfen.
- Wortkenntnis allein genügt nicht: Von den 65 Versen kommen nur 30 mit einfachen Verbformen aus.

Beispiele für frühe Verse: Joh 10,30 · Joh 17,16 · 1 Kor 3,23 · Gal 3,26.

## 5. Der Lernweg

| Etappe | Inhalt | Ergebnis |
|---|---|---|
| 1. Schrift | Alphabet, Doppellaute, Hauchzeichen, Akzente, Satzzeichen | Wörter laut lesen |
| 2. Erste Verse | etwa 100 häufigste Wörter; Artikel; "sein"; Grundidee der Fälle; Gegenwart in der 3. Person | kurze Verse und Versteile verstehen |
| 3. Satz verstehen | alle Fälle, Präpositionen, Pronomen, Adjektive, ganze Gegenwart; bis etwa 250 Wörter | erkennen, wer was mit wem tut |
| 4. Erzählung | Imperfekt, Aorist, Futur, dritte Deklination; bis etwa 450 Wörter | einfache Erzähltexte mit Hilfe lesen |
| 5. Dichte Texte | Partizip, Infinitiv, Konjunktiv, Imperativ, Perfekt, Passiv; schrittweise bis zu den Wörtern ab 10 Vorkommen | Briefe mit Hilfe lesen |
| 6. Auslegen | Abschnitt abgrenzen, Satzbau gliedern, Wortbedeutung im Kontext, Übersetzungen und Textausgaben vergleichen, Ergebnis begründen | einen Abschnitt Schritt für Schritt auslegen |

**[Vorschlag]** Formen werden vor allem erkannt, nicht gebildet. Grammatikbegriffe werden beim ersten Auftreten kurz auf Deutsch erklärt.

### Aufbau einer Einheit (rund 20 Minuten)

1. **Wiederholen (etwa 6 Min.):** fällige Wörter und Formen abrufen; falsch Beantwortetes kommt vor der neuen Einheit noch einmal, bis es richtig war **[Nutzer, 30.12.2026]**
2. **Entdecken (etwa 5 Min.):** ein neues Thema an einem echten Vers, dazu neue Wörter
3. **Üben (etwa 5 Min.):** Neues und Bekanntes gemischt; falsch Beantwortetes kommt am Ende noch einmal, bis es richtig war **[Nutzer, 30.12.2026]**
4. **Lesen und Beobachten (etwa 4 Min.):** ein Vers oder Versteil, dann eine Beobachtungsfrage

Regeln:
- Nach jedem Teil kann man aufhören, der Stand bleibt erhalten.
- Wiederholungen sind pro Tag begrenzt. Nach einer Pause wird der Rückstand auf mehrere Tage verteilt, und an diesen Tagen gibt es nur Wiederholung.
- Eine Einheit ist nicht dasselbe wie ein Tag: Einheiten bleiben immer ganz (Thema und neue Wörter gehören zusammen). Vorgesehen ist eine neue Einheit pro Tag, eine weitere ist freiwillig möglich.
- Ein neues Thema öffnet sich, wenn die vorige Einheit durchlaufen ist. Unsicheres bremst nicht, sondern kommt häufiger wieder.

### Beispiel (Skizze)

```
Joh 10,30
ἐγὼ καὶ ὁ Πατὴρ ἕν ἐσμεν.

[Was heißt das? Erst selbst überlegen]  -> [Lösung zeigen]

Beobachten: "ἕν" ist sächlich (eins), nicht männlich (einer).
Was sagt der Satz damit, und was lässt er offen?
-> eigene Notiz -> Vergleich mit Hinweisen (ohne Punkte)
```

### Auslegung: was geprüft wird und was nicht

- **Beobachtungen** am Text (Form, Fall, Bezug, Satzbau) haben eine prüfbare Antwort.
- **Deutungen** werden nie als richtig oder falsch bewertet. Die App zeigt Hinweise und Begründungswege. Wo Ausleger sich unterscheiden, nennt sie die wichtigsten Möglichkeiten.
- Typische Fehlschlüsse werden angesprochen, z. B. eine Wortbedeutung nur aus der Wortherkunft abzuleiten oder alle Bedeutungen in eine Stelle hineinzulesen.

## 6. Erste Version

**Umfang:** Etappe 1 und 2 mit dem vollständigen Ablauf einer Einheit.

- etwa 6 Einheiten Schrift und 20 Einheiten Erste Verse (100 Wörter, 5 je Einheit)
- Reihenfolge in Etappe 2: Artikel und Nominativ, "sein", Akkusativ, Genitiv, Gegenwart 3. Person, Dativ, häufige Präpositionen mit Genitiv, Dativ und Akkusativ
- mindestens ein Vers oder Versteil je Einheit in Etappe 2
- Hinweis auf die passende Lektion im Lehrbuch je Grammatikthema (4. Auflage 2025 der Neubearbeitung, nach dem Inhaltsverzeichnis der Leseprobe)
- Abschlusstest mit 10 zurückgehaltenen Versteilen

**Bildschirme**
- **Heute:** ein Knopf zum Starten, voraussichtliche Dauer, was dran ist
- **Einheit:** die vier Teile nacheinander
- **Vers:** Wort antippen zeigt Grundform, Bedeutung, Form in Klartext, Strong-Nummer und Link zur CSV-Bibel
- **Fortschritt:** gelernte Wörter, lesbare Verse, Anteil am NT-Text
- **Nachschlagen:** gelernte Wörter und Themen
- **Einstellungen:** Sicherung, Wiederherstellung, Schriftgröße, Quellenangaben

**Übungsarten:** Buchstabe und Laut zuordnen; Wort und Bedeutung abrufen mit Selbsteinschätzung; Form bestimmen (Auswahl); passendes Bezugswort antippen; Versteil verstehen.

**Fertig ist die erste Version, wenn**
1. alle 26 Einheiten am Handy und am PC durchlaufen werden können, auch ohne Internet;
2. Sicherung und Wiederherstellung auf einem zweiten Gerät denselben Stand ergeben;
3. jeder angezeigte Inhalt den Prüfvermerk aus Abschnitt 7 hat;
4. der Abschlusstest funktioniert und seine Versteile vorher nirgends in der App auftauchen.

**Ob die Methode wirkt**, zeigt sich erst nach dem Lernen und ist kein Teil der technischen Abnahme: Der Nutzer versteht mindestens 8 der 10 Versteile. Der Test enthält nur gelernte Wörter und Formen, ohne Antipphilfe. Der Nutzer schreibt oder denkt seine Übersetzung, sieht dann die Musterlösung und entscheidet selbst, ob der Sinn getroffen ist. Das Ergebnis bestimmt, ob vor Etappe 3 etwas geändert wird.

## 7. Inhalte und Quellen

| Baustein | Quelle | Rechte |
|---|---|---|
| Griechischer Text, Grundform, Formbestimmung, Strong-Nummer | [Nestle 1904](https://github.com/biblicalhumanities/Nestle1904) | Formbestimmung CC0; Text von 1904, Vermerk der Textdatei bei Übernahme prüfen |
| Satzbau (ab Etappe 3) | [MACULA Greek](https://github.com/Clear-Bible/macula-greek) | CC BY 4.0, Quellenangabe |
| Vergleichsausgabe (Etappe 6) | [SBLGNT](https://github.com/LogosBible/SBLGNT) | CC BY 4.0, Quellenangabe |
| Englische Wortbedeutungen zum Gegenprüfen | [STEPBible-Data](https://github.com/STEPBible/STEPBible-Data) | CC BY 4.0, Quellenangabe |
| Deutsche Übersetzung | Elberfelder 1905 | laut eBible.org gemeinfrei; Datei bei Übernahme prüfen |
| Deutsche Wortbedeutungen, Erklärungen, Fragen | selbst erstellt | eigene Inhalte |

**[Vorschlag]** Nestle 1904 ist die Grundlage, weil dort Text, Grundform, Form und Strong-Nummer schon zusammenpassen. Es ist nicht der Text heutiger Studienausgaben; Abweichungen werden in Etappe 6 selbst zum Thema.

**Nicht übernommen werden** Texte, Übungen und Vokabellisten aus dem Lehrbuch sowie Bibeltext und Lexikon der CSV-Bibel. Zur CSV-Bibel wird nur verlinkt. Die Seite hat den automatischen Abruf abgelehnt, daher sind Linkaufbau und Nutzungsregeln noch von Hand zu prüfen. Klappt der Link nicht sauber, entfällt er ohne Folgen für den Kurs.

### Prüfung der eigenen Inhalte
Freie deutsche Wortbedeutungen wurden nicht gefunden. Deshalb:
1. Claude entwirft Bedeutungen und Erklärungen in eigenen Worten.
2. Jede Bedeutung wird gegen das englische Lexikon aus STEPBible geprüft, jede Formangabe automatisch gegen die Nestle-Daten.
3. Erklärungen, Übersetzungen von Versteilen und Hinweise zur Auslegung werden in einem getrennten zweiten Durchgang geprüft: Formangaben gegen die Nestle-Daten, Übersetzungen gegen die Elberfelder 1905, Grammatikaussagen gegen eine nachlesbare Quelle, die beim Eintrag vermerkt wird.
4. Jeder Eintrag trägt einen Prüfvermerk, der auch zeigt, ob ein Mensch mit Griechischkenntnissen ihn gelesen hat. Was die Schritte 2 und 3 nicht bestanden hat, erscheint nicht in der App.
5. **[Nutzer]** Das Gegenlesen läuft parallel zum Lernen und hält den Start nicht auf. Was noch kein Mensch geprüft hat, ist in der App gekennzeichnet; Korrekturen kommen mit dem nächsten Update. Jemand mit Griechischkenntnissen, etwa von einer Bibelschule, liest die Inhalte der ersten Version gegen. Das ist wichtig, weil der Nutzer als Einsteiger Fehler selbst kaum erkennt.

### Aussprache
**[Vorschlag]** Die im deutschen Unterricht übliche Schulaussprache (erasmisch), beschrieben mit deutschen Beispielwörtern. Die erste Version enthält keinen Ton, weil Computerstimmen für Griechisch meist neugriechisch sprechen. Eigene Aufnahmen können später dazukommen.

**[Nutzer, 31.12.2026]** Beim Lesen gibt es eine Lesekontrolle: erst laut lesen, dann die Lautschrift Silbe für Silbe unter dem griechischen Wort vergleichen. Die Lautschrift entsteht nach festen Regeln aus dem griechischen Text (`src/lib/sound.ts`).

## 8. Technik

**[Vorschlag]**
- Web-App, die sich auf den Startbildschirm legen lässt und offline läuft (PWA), für Android, iPhone und PC.
- Sie besteht nur aus fertigen Dateien. "Ohne Server" heißt: Es gibt keinen Dienst, der Lerndaten speichert. Die Dateien müssen trotzdem unter einer https-Adresse liegen, damit das Handy sie laden und offline halten kann, z. B. bei einem kostenlosen Dienst für statische Seiten. Diese Adresse wird schon für den ersten Test am Handy gebraucht, nicht erst am Ende. Die Seite darf öffentlich erreichbar sein, weil sie nur Kursinhalte und keine Lerndaten enthält. Hochgeladen wird erst nach Zustimmung des Nutzers.
- Programmiersprache TypeScript. Zum Entwickeln wird Node.js gebraucht, das auf dem Rechner noch fehlt.
- Griechische Schrift wird mitgeliefert, damit alle Zeichen überall richtig erscheinen.

**Getrennte Teile**
1. **Datenaufbereitung:** macht aus den Quellen geprüfte Kursdateien; läuft nur beim Entwickeln.
2. **Kursinhalte:** Einheiten als Textdateien, ohne Programmkenntnisse lesbar.
3. **Wiederholungsplaner:** entscheidet, was wann drankommt; ohne Oberfläche testbar.
4. **Lernstand:** speichert jede Antwort mit Zeitpunkt auf dem Gerät. So kann ein Abgleich später ergänzt werden.
5. **Oberfläche:** zeigt Einheiten und nimmt Antworten an.

**Sicherung:** eine Datei zum Speichern und Einlesen. Die App erinnert wöchentlich daran. Beim Einlesen zeigt sie Datum und Umfang beider Stände und fragt, bevor sie etwas ersetzt. Beschädigte Dateien lehnt sie ab, ohne den vorhandenen Stand anzutasten.

**Datenschutz:** keine Konten, keine Nutzungsmessung, keine Lerndaten nach außen.

**Tests:** Planer (auch nach langer Pause und bei Zeitumstellung), Sicherung und Wiederherstellung, automatische Prüfung aller Kursdaten, ein kompletter Durchlauf einer Einheit in Handygröße und am PC.

## 9. Was gebraucht wird

| Was | Wer |
|---|---|
| Entscheidungen und Rückmeldung nach den ersten Einheiten | Nutzer |
| Programm, Datenaufbereitung, Entwürfe der Inhalte | Claude |
| Gegenlesen durch jemanden mit Griechischkenntnissen | vom Nutzer anzufragen, parallel zum Lernen |
| Node.js auf dem Entwicklungsrechner | Installation nach Zustimmung |
| https-Adresse für die fertigen Dateien | Nutzer wählt vor dem ersten Test am Handy |

## 10. Risiken

| Risiko | Gegenmaßnahme |
|---|---|
| Fehler in eigenen Inhalten | Prüfweg aus Abschnitt 7, Gegenleser |
| Lernstand geht verloren | Sicherung mit Erinnerung |
| Zu wenige passende Verse am Anfang | Versteile, Antipphilfen, Auswahl von Hand |
| Inhalte dauern länger als das Programm | erst Etappe 1 und 2, dann auswerten |
| Methode passt nicht zum Lernenden | Test mit zurückgehaltenen Versteilen |

## 11. Dem Umsetzenden überlassen

Bibliotheken und Oberflächengerüst, genauer Wiederholungsalgorithmus (ein erprobter offener ist vorzuziehen), Tagesgrenzen für Wiederholungen, Dateiformate, Zuschnitt der einzelnen Einheiten im Rahmen von Abschnitt 6. Das Aussehen wird vor der Umsetzung mit dem Nutzer an Entwürfen abgestimmt.

## Quellen zur Lernforschung
- Dunlosky u. a. (2013), [Improving Students' Learning With Effective Learning Techniques](https://scholars.duke.edu/publication/954654)
- Kim & Webb (2022), [The Effects of Spaced Practice on Second Language Learning](https://ir.lib.uwo.ca/etd/8600/)
- Nakata & Suzuki (2019), Mixing grammar exercises facilitates long-term retention, *The Modern Language Journal*
- [Übungsart und Übungsplan in der Fremdsprache](https://www.cambridge.org/core/journals/studies-in-second-language-acquisition/article/dynamic-interplay-between-practice-type-and-practice-schedule-in-a-second-language/C01D682D82EDBD00AF29965FCA57BAF3), Studies in Second Language Acquisition

Die Studien wurden über Zusammenfassungen ausgewertet, nicht im Volltext.
