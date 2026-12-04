# Gamer Adventskalender

[Direkt im Browser spielen](https://thilogic-oss.github.io/Gamer-Adventskalender/)

24 Adventstürchen mit eigenen Aufgaben, Fähigkeiten und Andenken: fünf Tage mit je drei Rätselräumen aus der Draufsicht sowie 19 lange Platformer-Abenteuer mit vier bis fünf Etappen. Canvas-Grafik, Web-Audio-Musik und Touch-Steuerung. Kein Framework, keine zusätzlichen Abhängigkeiten und kein Build-Schritt erforderlich.

## Starten

Mit Node.js im Projektordner `npm start` ausführen und http://localhost:4178 öffnen. Unter Windows alternativ `START_LUMI.cmd` doppelklicken. Der Inhalt von `dist` lässt sich auf jedem statischen Webserver hosten.

## Ein Kalender zum Suchen und Öffnen

Die Zahlen 1–24 werden zufällig verteilt. Die Anordnung wird gespeichert und bleibt danach gleich. Türen haben sichtbare Rahmen, Scharniere, Griffe und eine animierte Klappe. Beim ersten Öffnen erscheint eine Einführung zur jeweiligen Spielidee. Die Klappe zeigt nach dem Öffnen eine Miniaturwelt. Im offenen Modus kannst du auch zukünftige Tage spielen. Beim Wechsel in den Adventsmodus schließen diese wieder, bis ihr Datum erreicht ist; gespeicherte Fortschritte und die Anordnung bleiben erhalten. Verfügbare Tage bleiben offen; der Inhalt geschlossener Türen wird auch für Screenreader verborgen. Bereits geöffnete Türchen lassen sich direkt erneut spielen.

Im Dezember werden die Tage nach `Europe/Berlin` freigeschaltet. Am 1. Dezember ist Tag 1 verfügbar, am 24. alle 24. Außerhalb des Dezembers bleibt Tag 1 als Vorschau offen. „Alle Level ausprobieren“ aktiviert jederzeit freies Spielen. Der Kalender aktualisiert sich bei offenem Tab innerhalb von 15 Sekunden nach Mitternacht.

Anordnung, geöffnete Türen, abgeschlossene Abenteuer, Sterne und Bestzeiten liegen pro Kalenderjahr im localStorage dieses Browsers. Vorhandene Spielstände der ersten Edition bleiben erhalten. Ein Gerätewechsel überträgt den Spielstand nicht. Die Freischaltung verwendet die Gerätezeit und ist eine spielerische Kalenderfunktion.

## Spielen

- A/D oder Pfeiltasten: bewegen
- Leertaste, W oder Pfeil hoch: springen, normalerweise mit Doppelsprung; unter Wasser schwimmen
- **E oder Umschalt: die Fähigkeit dieses Tages**
- R: zum Checkpoint zurück bzw. aktuellen Rätselraum zurücksetzen; Esc: pausieren
- Im Pausenmenü lassen sich die heutige Aufgabe und Fähigkeit erneut erklären
- Auf kleinen Bildschirmen und Touch-Geräten erscheinen Bewegung, Sprung und die E-Taste als Bildschirmsteuerung

Die Ziellaterne wird erst nach erfüllter Tagesmission aktiv. Drei Lichtsterne pro Tag sind freiwillige Zusatzaufgaben. Sichere Checkpoints stehen auf festen Plattformen; gesammelte Missionsobjekte und Sterne bleiben bei einem Sturz erhalten. Zwischenstände werden beim Erreichen von Checkpoints, Verlassen, Pausieren und Schließen gespeichert. Rätselzüge speichern zusätzlich unmittelbar. Ein geöffnetes Türchen setzt seinen Zwischenstand automatisch fort; im Pausenmenü lässt sich das gesamte Abenteuer von vorne beginnen.

## Räume ohne Sprungpassagen

Tag 2 (Portal-Winterpost), 11 (Winterarchiv), 14 (Magnetwerk), 17 (zwei Füchse) und 21 (Lichtmaschine) enthalten jeweils drei eigenständige Räume aus der Draufsicht. Du bewegst dich mit WASD oder allen vier Pfeilen. E zieht Kisten, dreht Runen/Spiegel oder wechselt den Fuchs, je nach Tag. Z nimmt einen Zug zurück, T gibt einen zunehmend deutlicheren Tipp, R setzt nur den aktuellen Raum zurück. Auf dem Handy gibt es dafür ein Steuerkreuz und eigene Schaltflächen.

Pakete können durch Portale reisen; Metallkisten lassen sich durch für Lumi gesperrte Gitter ziehen. Zwei Füchse müssen gleichzeitig auf passenden Platten warten. Im Archiv verbinden sich Kistenziele, Schlüssel und Runencodes aus lesbaren Tafeln. In den Lichtkammern muss jede Farbe mit korrekt gedrehten Spiegeln zum passenden Empfänger gelangen. Alle 15 Räume besitzen überprüfte vollständige Lösungswege. Die Strahlen der Lichtkammern sind ungefährlich.

## Lange Expeditionen

Die meisten Action-Tage umfassen 64 Plattformen in vier benannten Etappen. Das Finale hat 80 Plattformen in fünf Etappen; Auf- und Abstieg bestehen aus 48 Plattformen in vier Stockwerken. Die horizontalen Routen sind etwa 18.000–26.500 Spieleinheiten lang. Layout, Gelände und Hindernisse entwickeln sich im Verlauf. Kontrolltore verlangen jeweils die Missionsobjekte oder die Fähigkeit der aktuellen Etappe. Checkpoints und Zwischenstände erlauben mehrere Spielsitzungen. Es gibt keine künstliche Mindestspielzeit; die Dauer hängt von Können, Erkundung und Fehlversuchen ab.

R führt im Platformer zum letzten Checkpoint zurück. Im Pausenmenü kann das komplette Abenteuer zurückgesetzt werden. Der Schneekönig steht nun am Ende dreier Vorhöfe: sechs Frostsiegel müssen zerstört und der Boss zwölfmal getroffen werden.

## 24 verschiedene Spielregeln

Die Tage umfassen Dash-Siegel, verbundene Portalpaare, Lawinenflucht, umkehrbare Schwerkraft, selbstfahrende Schlitten, persönliche Zeitreise, Pogo-Gegner, Schneeballziele, einen Gleitschirm mit Aufwinden, Taktplattformen, Schlüsselsuche, Sternenhaken, Suchlicht und Tarnung, Magnetphysik, selbst gebaute Eisplattformen, eine Bossarena, Echo-Bodenplatten, ein zu rettendes Glühwürmchenvolk, Unterwasser-Schwimmen mit Luftvorrat, einen vertikalen Abstieg, Zeitstopp und Laser, einen Aufstieg gegen eine Flut, Dunkelheit und Leuchtfeuer sowie ein Finale mit wechselnden Kräften und Boss. Jede Mission vergibt ein eigenes erzählerisches Andenken.

## Prüfen und weiterentwickeln

`npm test` führt 141 Prüfungen aus: Kalender, Moduswechsel mit zukünftigen Türchen und erhaltenen Spielständen, Anordnung, Spielfigur und Kollisionen, Tagesfähigkeiten, Missionsbedingungen, Checkpoints, Bossprojektile, Sprunggeometrie der langen Expeditionen, alle 15 Rätsel-Lösungswege, komplette Rätsel-Abenteuer einschließlich Raumwechsel, Rückgängig, Hinweise und gespeicherte Zwischenstände. Der Gravitationslauf wird vollständig mit Schwerkraftwechseln, Sprüngen, Checkpoints, Runen und aktivem Raumriss durchgespielt. Die übrigen Geometrietests isolieren Gegner und zeitabhängige Hindernisse; die Mechaniktests prüfen diese getrennt. Die Lösungswege sind ausführbare Aktionsfolgen, keine bloßen Erfolgsschalter. Der optionale Helfer `node scripts/solve-puzzles.mjs` kann diese erneut suchen. Ein vollständiger menschlicher Durchlauf aller langen Missionen wurde nicht durchgeführt.

`dist/gravity-level.mjs` baut Türchen 4 als Gravitationsflucht: 16 Kammern mit getrennten Deckeninseln, Bodenlücken, 32 abwechselnd oben und unten liegenden Runen, Dornen und einem verfolgenden Raumriss. Laternen sichern den Weg und geben einen kurzen Vorsprung. Ein vollständiger Physik-Durchlauf mit aktiven Gefahren prüft den Weg; alte Zwischenstände dieses neu aufgebauten Parcours beginnen am Start.

`dist/campaign.mjs` erweitert die übrigen Action-Tage zu Expeditionen; `dist/puzzles-data.mjs` enthält die 15 Räume. `dist/puzzle-engine.mjs` und `dist/puzzle-renderer.mjs` bilden die eigenständige Rätsel-Spielart. `dist/engine.mjs` enthält die Platformer-Physik. Die ursprünglichen und kurzen Routen bleiben in `dist/levels.mjs` für Regressionstests erhalten. Die optionale Google-Schrift hat lokale Fallbacks. Ton startet ausschließlich nach Klick auf den Tonknopf.

## GitHub Pages veröffentlichen

GitHub Pages verwendet den Ordner `docs` auf dem Branch `main`. Nach Änderungen an `dist` mit `npm run build` die veröffentlichte Kopie aktualisieren und beide Ordner committen. `dist` bleibt die Quelle für den lokalen Server und die Tests.
