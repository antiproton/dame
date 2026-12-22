# Dame / Checkers


## Deutsch

**Einstellungen** · `config.php` enthält die Vorgaben für Spiel, Chat, Smileys, Online-Betrieb, Speicher, Training und Benchmark. Gespeicherte persönliche Einstellungen haben Vorrang. Nur öffentliche Werte in `DAME_PUBLIC` eintragen. Angaben unten sind Standardwerte.

Hauptseite, Lobby und Online-Brett melden alle 10 Sekunden eine zufällige Browserkennung. Mehrere Tabs zählen einmal. Nach 30 Sekunden ohne Meldung entfällt der Eintrag. Aktiv bedeutet beide Spieler anwesend, wartend bedeutet mindestens ein offenes Angebot pro Browser. Die Zählung speichert keine IP-Adressen.

**Online** · Beide Spieler können jederzeit nach dem Beitritt aufgeben. Nach Bestätigung gewinnt die Gegenseite. PHP 8.1+ und HTTPS (lokal auch HTTP). „Mensch vs. Mensch · Lobby“ öffnet die Liste. Öffentlich anbieten (Weiß) oder Beitreten (Rot). Die Lobby aktualisiert sich alle zwei Sekunden. Offene Angebote lassen sich zurückziehen und verschwinden nach 30 Sekunden ohne Kontakt. Alte private Partien bleiben privat. „Letzte Partie öffnen“ nutzt die gespeicherten Browserdaten. Aktive Tabs fragen etwa einmal pro Sekunde ab. Für Internetspiele beide Geräte mit derselben öffentlichen Website verbinden.

Der Server speichert JSON außerhalb des Webordners im privaten Unterordner des PHP-Temp-Verzeichnisses. Für dauerhafteren Speicher `DAME_DATA_DIR` auf einen privaten, beschreibbaren Ordner außerhalb des Webroots setzen (Linux 0700). Temporäre Dateien können früher entfernt werden. Nach einer Stunde ohne Spielaktivität (Erstellung, Beitritt, Zug oder Aufgabe) verfällt die Partie samt Chat. Nur die beiden Spieler sehen die letzten 50 Klartextnachrichten (je 240 Zeichen). Chat und Statusabfragen verlängern die Frist nicht. Die API löscht abgelaufene Dateien bei Zugriff und prüft den Bestand alle 30 Sekunden bei Anfragen. Ohne Besucher optional jede Minute `php /absoluter/pfad/dame/online/cleanup.php` per Cron mit demselben Datenordner und Benutzer wie die Webanwendung ausführen. Maximal 1.000 gespeicherte Partien. Für öffentliche Nutzung die Erstellung am Webserver begrenzen.

Hausregel in allen Varianten und im Benchmark: Eine Dame pro Seite ohne weitere Steine ergibt sofort Remis, wenn keine der beiden schlagen kann.

Nach Spielende öffnet sich die Partieübersicht. „Brett ansehen“ schließt sie. Über „Partieübersicht“ lässt sie sich wieder öffnen.

Deutsch, International und Englisch sind getrennt gespeichert. Alle nutzen vereinfachte Remisregeln. Der Benchmark unterstützt alle drei Varianten. Bot B bewertet Deckung, Zentrum und im Endspiel den Weg zur Dame sowie den Abstand zum Gegner. Der JSON-Export enthält die Bewertungsgewichte für spätere Trainingsvergleiche. Unter **Training** verändert der Bot pro Runde ein Gewicht. Er übernimmt es nur mit mehr als 50 % der Punkte in beiden Gruppen à 20 Partien mit Farbwechsel. 40–50.000 Partien in 40er-Schritten. Der Browser speichert den Fortschritt je Variante. „Modell aktivieren“ gilt nach dem Neuladen für beide Farben auf Mittel und Schwer. „Standard nutzen“ deaktiviert das Modell. Neue Läufe bauen auf dem letzten Trainingsstand auf. Der Benchmark bleibt unverändert.

Version 1.6.5 speichert Partie und Spielfeldgröße automatisch im selben Browser auf derselben Website. „Neue Partie“ oder ein Moduswechsel ersetzt die Partie. Dafür muss der lokale Browser-Speicher verfügbar sein.

Für die Installation `index.php`, `version.php`, `config.php`, `css/`, `js/`, `bots/`, `online.php`, `online/`, `training.php`, `benchmark.php` und `benchmark/` gemeinsam übertragen. Das Brett ist maximal 800 px breit. Weiß und Rot nutzen eigene Bot-Dateien und eine gemeinsame Suche.

In XAMPP Apache starten und `http://localhost/dame/` öffnen. Beim Update alte `index.html` und `benchmark.html` aus dem Webordner entfernen. Wähle **Mensch vs. Bot** oder **Bot vs. Bot**. Weiß beginnt. Klicke auf einen Stein und dann auf ein markiertes Ziel. Im Bot-Duell lässt sich das Zugtempo ändern.

Auf dem 8×8-Brett schlagen einfache Steine vorwärts. Schlagen und Weiterschlagen sind Pflicht. Die vollständigen Regeln stehen im Spiel. Drei Spielstärken, Pause, Rücknahme und Zugverlauf sind verfügbar.

**Bot-Benchmark** in der Fußzeile öffnet das Turnier. A = Referenz aus 1.4.0 (Mittel, 1.500 interne Elo), B = Strategie, R = Zufall. 2–50.000 Partien in Paaren mit Farbwechsel. Für reproduzierbare Züge denselben Startseed und kein Zeitlimit verwenden. Ergebnisse als JSON speichern.

## English

**Settings** · Edit `config.php` for game, chat, emoji, online, storage, training and benchmark defaults. Saved player preferences take precedence. Keep private values out of `DAME_PUBLIC`. Values below are defaults.

The home page, lobby and online board report a random browser ID every 10 seconds. Tabs count once. Entries expire after 30 seconds. Active games require both players present. Waiting counts browsers with public offers. The counter stores no IP addresses.

**Online** · Once both players have joined, either may resign. Confirming awards the win to the opponent. PHP 8.1+ and HTTPS (HTTP on localhost). Open the lobby to offer a game as white or join as red. The list refreshes every two seconds. Withdraw a waiting offer or close the tab to hide it after 30 seconds without contact. Older private games stay private. Resume with the same browser and site data. Foreground polling runs about once per second. Both players need the same public website for internet play.

JSON files live in a private PHP temp subdirectory outside the web root. For persistent storage set `DAME_DATA_DIR` to a private writable directory outside the web root (Linux 0700). Temporary files may be removed early. Games and chats expire one hour after creation, joining, a move or resignation. Only the players see the last 50 plain text messages (240 characters each). Chat and polling do not extend expiry. The API deletes expired games on access and sweeps every 30 seconds during traffic. For idle sites run `php /absolute/path/dame/online/cleanup.php` every minute via cron with the same data directory and user as the web app. Limit 1,000 stored games. Rate-limit creation at the web server for public use.

House rule for all variants and benchmarks: One king per side with no other pieces is an immediate draw if neither king can capture.

The game summary opens automatically at the end. Use “Brett ansehen” to review the board and “Partieübersicht” to reopen the summary.

German, international and English games are saved separately. All use simplified draw rules. The benchmark supports all three variants. Bot B evaluates support, central control and, in endgames, promotion progress and distance to the opponent. JSON includes evaluation weights for future training comparisons. **Training** varies one weight per round. It accepts a change only above 50% in both sets of 20 color-swapped games. Run 40–50,000 games in steps of 40. Browser progress is separate per variant. Activate the model for both colors on medium and hard after reload, or switch back to defaults. New runs start from the last training result. Benchmark weights stay fixed.

Version 1.6.5 saves the game and board size in the same browser on the same site when local storage is available. Starting a new game or switching modes replaces the saved game.

Deploy `index.php`, `version.php`, `config.php`, `css/`, `js/`, `bots/`, `online.php`, `online/`, `training.php`, `benchmark.php` and `benchmark/` together. Board width is capped at 800 px. White and red have separate bot files and share the search engine.

Start Apache in XAMPP and open `http://localhost/dame/`. When upgrading, remove the old `index.html` and `benchmark.html` from the web directory. Choose **Mensch vs. Bot** (human vs. bot) or **Bot vs. Bot**. White starts. Select a piece and then a highlighted square. You can adjust the speed in bot matches.

On this 8×8 board, men capture forward. Captures and follow-up jumps are mandatory. The German interface includes the full rules, three difficulty levels, pause, undo and move history.

**Bot-Benchmark** in the footer opens the tournament. A = 1.4.0 reference (medium, 1,500 internal Elo), B = strategy, R = random. Play 2–50,000 games in color-swapped pairs. Reuse the seed with no time limit to reproduce moves. Export results as JSON.

## Tests

`node test.js` — Regeltests und zwölf Bot-Partien / Rule checks and twelve bot games.

`node benchmark/test.cjs` — Reproduzierbarkeit und 100 Partien / Reproducibility and 100 games.
node ui.cjs — Simulierte Oberfläche / simulated interface

`node benchmark/variants.cjs 50` — 100 Partien je Variante im Worker-Code / 100 games per variant using the worker code.

`node benchmark/training.cjs` — Training und Modellwahl / Training and model selection.

`node online/test.cjs` — Online-Test mit PHP im PATH / Online test with PHP on PATH.
