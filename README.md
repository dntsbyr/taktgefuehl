# Taktgefühl

DJ-Schule im Browser: virtuelles Pult mit Live-Coach, Lehrbuch mit 22 Lektionen, Weg zum Techno-DJ mit Prüfung, vier Stufen, Gehörtraining.

```
npm install
npm run dev     # http://localhost:3000
npm run build && npm start
```

| Ort | Inhalt |
| --- | --- |
| `app/` | Seiten: `/` Pult, `/weg` Etappen, `/lehrbuch/[id]`, `/training`, `/zuschauen` |
| `components/` | React-Oberfläche |
| `lib/tracks.js` | Synthese der Übungstracks, BPM-Erkennung, Tonarten |
| `lib/engine.js` | Decks, Mixer, Effekte (Web Audio) |
| `lib/desk.js` | Regler, Teller, Wellenformen, Tastatur |
| `lib/coach.js` | Live-Tipps und Bewertung der Übergänge |
| `lib/lektionen.js` | Lehrbuchtexte und Übungsschritte |
| `lib/gruende.js` | Texte der Popups am Regler: was passiert und warum |
| `lib/automix.js` | „Zuschauen“: mischt eigene Songs selbst und erklärt jeden Handgriff |
| `lib/songs.js` | sucht für jede Übung passende eigene Songs aus, sonst Übungstracks |
| `musik/` | Eigene Musik: liest die App in jedem Browser selbst ein, nur auf diesem Rechner, nicht im Git |
| `lib/keylock.js` | Key Lock: hält die Tonhöhe fest, wenn sich das Tempo ändert |
| `lib/tonart.js` | Schätzt die Tonart eigener Musik und sagt, ob sie sicher ist |
| `lib/raster.js` | Findet Kick, Eins und Phrasen in eigener Musik, dazu Drops |
| `lib/tempo.js` | Bestimmt das Tempo über den ganzen Song, auch wenn es mittendrin wechselt |
| `lib/halftime.js` | Erkennt den Halftime-Beat von Dubstep |
| `lib/erkennen.js` | Erkennt das Genre am Beat, sagt aber auch, wenn es unsicher ist |
| `lib/genres.js` | Genres mit Tempobereich, dazu die Mischweise der Dubstep-Stile |
| `lib/kiste.js` | Merkt sich eigene Musik (IndexedDB) |
| `lib/musikordner.js`, `app/api/musik/` | Server: lesen den Ordner `musik/` und legen neue Songs hinein |
| `lib/pruefen.js`, `lib/pruefen.worker.js` | Prüfen neue Songs im Hintergrund |
| `lib/verlauf.js` | Merkt sich, wann welcher Song dran war, damit alle an die Reihe kommen |
| `lib/lernen.js` | „Zuschauen“ lernt nach jedem Übergang ein Stück dazu |
| `lib/lernstand.js` | Rechnet Gelerntes zusammen, für Browser und Server gleich |
| `lib/lerndatei.js`, `app/api/lernen/` | Server: speichern das Gelernte in `lernstand.json` |
| `lib/ablauf.js` | Führt eine Lektion Schritt für Schritt aus |
| `test/` | Tests für Lernen, Verlauf, Musikordner und Genre-Erkennung: `npm test` |

## Eigene Musik

Songs sind nicht dabei. Lege deine eigenen Dateien (mp3, m4a, wav, flac …) in einen Ordner `musik/` neben `app/`, dann liest die App sie selbst ein. Du kannst sie auch direkt im Browser laden. Nach der Prüfung kopiert die App sie dann selbst nach `musik/`, damit jeder Browser auf diesem Rechner sie hat. Vorhandene Dateien überschreibt sie dabei nie. „Zuschauen“ braucht mindestens zwei eigene Songs, entweder mit durchlaufender Kick oder modernen Dubstep (Brostep, Riddim und Ähnliches, etwa 134 bis 160 BPM). Beim Laden wählst du ein Genre (Techno, House, Riddim, Tearout, Melodic Dubstep und weitere) oder lässt es automatisch erkennen. Am Beat erkennt die App Dubstep, Techno, Hard Techno, House, Drum & Bass und Hip-Hop. Ist sie unsicher, steht „Nicht erkannt“ dabei, und du wählst selbst. Stile wie Riddim oder Trance unterscheiden sich nur im Klang, die wählst du immer selbst. Die Prüfung läuft im Hintergrund und geht nach dem Neuladen der Seite weiter. Dubstep erkennt die App am Halftime-Beat und mischt ihn von Drop zu Drop, je nach Stil mit Drop-Wechsel, Drop in Drop, Double Drop oder Drop-Chop. Liegt sie falsch, änderst du das Genre in der Plattenkiste unter „Stil“. Ohne eigene Musik übst du mit den eingebauten Übungstracks.

## Wie „Zuschauen“ dazulernt

Nach jedem Übergang rückt die App ihre Auswahl ein Stück weiter, ohne von vorn anzufangen. Sie lernt aus zwei Quellen: aus deinem Urteil („Gut“ oder „Nicht gut“) und aus einer eigenen Messung am Ausgang (kommt der Bass auf dem Drop wirklich, bleibt die Lautstärke gleich?). Dein Urteil zählt mindestens viermal so viel, und die Messung bewegt nie etwas gegen dein Urteil. Gelernt wird, welche Technik, welches Songpaar, welcher Ausstieg und welcher Drop gut funktionieren. Die Messung ersetzt kein Gehör. „Gelerntes vergessen“ setzt alles zurück.

Damit nicht immer dieselben Songs laufen, wartet jeder gespielte Song, bis die anderen passenden dran waren. Das Gelernte entscheidet nur, wer früher und wer später kommt. Songs, die die App noch nicht kennt, zieht sie vor. Die Reihenfolge merkt sich der Browser auch über das Neuladen hinweg.

Das Gelernte steht in `lernstand.json` im Projektordner (nicht im Git). Alle Browser auf diesem Rechner teilen sich die Datei. Läuft der Server gerade nicht, wartet Neues im Browser und wird später nachgetragen. Songs erkennt die App dabei am Namen. Geht die Datei verloren, bringen die Browser ihr Wissen zurück.

`npm test` prüft das Lernen: Urteil gegen Messung, Rücknahme, Offline-Betrieb, doppelte Anfragen, verlorene Datei und 6000 Übergänge am Stück.

Der Fortschritt in Lektionen und Übungen liegt im `localStorage` des Browsers. Es gibt keine Datenbank, und nichts verlässt den Rechner.
