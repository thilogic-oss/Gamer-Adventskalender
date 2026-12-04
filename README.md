# Gamer Adventskalender

[Direkt im Browser spielen](https://thilogic-oss.github.io/Gamer-Adventskalender/)

24 Adventstürchen mit eigenständigen Spielideen: 19 Action-Abenteuer und fünf Rätselreisen mit jeweils vier Räumen. Keine Abhängigkeiten und kein Build-Schritt zum Spielen erforderlich.

## Starten

Mit Node.js im Projektordner `npm start` oder `node server.mjs` ausführen und http://localhost:4178 öffnen. Unter Windows startet `START_LUMI.cmd` den lokalen Server. `dist` enthält die vollständige statische Webseite.

## Kalender und Spielstände

Die Zahlen werden zufällig verteilt und ihre Anordnung gespeichert. Türen öffnen sich sichtbar mit Scharnieren und einer Klappe. Im Adventsmodus werden Tage nach der Zeit in Europe/Berlin freigeschaltet. Außerhalb des Dezembers ist Tag 1 als Vorschau offen. Der offene Modus erlaubt alle Tage; beim Wechsel zurück schließen zukünftige Türen wieder. Spielstände, Sterne und Andenken bleiben gespeichert. Kalenderdaten liegen pro Kalenderjahr im localStorage dieses Browsers.

Überarbeitete Regeln werden beim nächsten Öffnen des jeweiligen Türchens erneut erklärt. Alte Zwischenstände neu gebauter Parcours beginnen am Start, weil ihre Koordinaten nicht mehr zum neuen Weg passen. Erreichte Sterne und Andenken bleiben erhalten.

## Unterschiedliche Herausforderungen

Die Action-Tage verwenden eigene Oberflächenfolgen, Abstände und Aufgaben statt derselben 64 Plattformen. Das Spektrum reicht von Dash-Wänden, Bremsgattern und instabilen Zeitkapseln über Aufwinde, Hakenketten und selbst gebaute Eisbrücken bis zu Deckungen, Tauchschleusen, einem verzweigten Suchgarten und einem Boss mit drei Angriffsphasen. Das Finale wechselt zwischen fünf Kräften. Türchen 4 bleibt die Gravitationsflucht mit 16 Kammern und einem verfolgenden Raumriss.

Die fünf Rätseltage (2, 11, 14, 17 und 21) besitzen jeweils eine neue Meisterkammer. Portaltransport, Runenlogik, Magnetgitter, zwei steuerbare Füchse und farbige Lichtwege verbinden sich dort zu eigenen Schlussaufgaben. Alle 20 Räume besitzen ausführbare Lösungswege. Die Strahlen der Rätselräume sind ungefährlich.

## Steuerung

- A/D oder Pfeile links/rechts: bewegen
- Leertaste/W/Pfeil hoch: springen bzw. schwimmen
- E/Umschalt: die Fähigkeit dieses Tages
- R: letzter Checkpoint; Esc: Pause
- Rätsel: WASD/Pfeile in alle Richtungen, E interagieren, Z rückgängig, T gestufte Tipps, R aktuellen Raum zurücksetzen

Auf Touch-Geräten erscheinen Bildschirmtasten. Pause hält die Spielsimulation einschließlich Gefahren an. Sichere Laternen und Luftblasen speichern den Zwischenstand. Die Fähigkeitsbeschreibung und Tagesaufgabe sind im Pausenmenü erneut erreichbar. Drei Lichtsterne sind freiwillige Zusatzziele; Ziellaternen und Kontrolltore verlangen die Tagesmission.

## Prüfen

`npm test` führt die Tests zu Kalender, Kollisionsphysik, Fähigkeiten, Missionsbedingungen, Checkpoints, Bossphasen, Tarnung, Eisbau, Zeitkapseln, Tauchschleusen und vollständigen Rätsellösungen aus. `node scripts/verify-routes.mjs` prüft Flug-, Haken-, Eis- und Rückwege mit den echten Fähigkeiten. `node scripts/solve-puzzles.mjs` kann die 20 Rätsel-Lösungsfolgen erneut suchen.

Die Sprung- und Fähigkeitsprüfungen isolieren die übrigen Gefahren, um Geometriefehler zu erkennen. Gefahren und Missionsbedingungen haben eigene Mechaniktests. Gravitationslauf, Tauchreise und alle Rätselräume werden vollständig mit ihren aktiven Regeln durchgespielt. Ein vollständiger menschlicher Durchlauf aller Action-Level wurde nicht durchgeführt.

## GitHub Pages

GitHub Pages veröffentlicht `docs` auf Branch `main`. Nach Änderungen an `dist` mit `npm run build` bzw. `node scripts/build-pages.mjs` die veröffentlichte Kopie aktualisieren und beide Ordner committen.
