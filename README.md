# Dame / Checkers


## Deutsch
Deutsch, International und Englisch sind getrennt gespeichert. Alle nutzen vereinfachte Remisregeln. Der Benchmark gilt nur für deutsche Dame.

Version 1.4.0 speichert Partie und Spielfeldgröße automatisch im selben Browser auf derselben Website. „Neue Partie“ oder ein Moduswechsel ersetzt die Partie. Dafür muss der lokale Browser-Speicher verfügbar sein.

Für die Installation `index.html`, `css/`, `js/`, `bots/`, `benchmark.html` und `benchmark/` gemeinsam übertragen. Das Brett ist maximal 800 px breit. Weiß und Rot nutzen eigene Bot-Dateien und eine gemeinsame Suche.

Öffne `index.html` direkt im Browser. Wähle **Mensch vs. Bot** oder **Bot vs. Bot**. Weiß beginnt. Klicke auf einen Stein und dann auf ein markiertes Ziel. Im Bot-Duell lässt sich das Zugtempo ändern.

Auf dem 8×8-Brett schlagen einfache Steine vorwärts. Schlagen und Weiterschlagen sind Pflicht. Die vollständigen Regeln stehen im Spiel. Drei Spielstärken, Pause, Rücknahme und Zugverlauf sind verfügbar.

**Bot-Benchmark** in der Fußzeile öffnet das Turnier. A = Referenz aus 1.2.2 (Mittel, 1.500 interne Elo), B = Strategie, R = Zufall. 2–50.000 Partien in Paaren mit Farbwechsel. Für reproduzierbare Züge denselben Startseed und kein Zeitlimit verwenden. Ergebnisse als JSON speichern.

## English
German, international and English games are saved separately. All use simplified draw rules. The benchmark covers German games only.

Version 1.4.0 saves the game and board size in the same browser on the same site when local storage is available. Starting a new game or switching modes replaces the saved game.

Deploy `index.html`, `css/`, `js/`, `bots/`, `benchmark.html` and `benchmark/` together. Board width is capped at 800 px. White and red have separate bot files and share the search engine.

Open `index.html` in a browser. Choose **Mensch vs. Bot** (human vs. bot) or **Bot vs. Bot**. White starts. Select a piece and then a highlighted square. You can adjust the speed in bot matches.

On this 8×8 board, men capture forward. Captures and follow-up jumps are mandatory. The German interface includes the full rules, three difficulty levels, pause, undo and move history.

**Bot-Benchmark** in the footer opens the tournament. A = 1.2.2 reference (medium, 1,500 internal Elo), B = strategy, R = random. Play 2–50,000 games in color-swapped pairs. Reuse the seed with no time limit to reproduce moves. Export results as JSON.

## Tests

`node test.js` — Regeltests und zwölf Bot-Partien / Rule checks and twelve bot games.

`node benchmark/test.cjs` — Reproduzierbarkeit und 100 Partien / Reproducibility and 100 games.
node ui.cjs — Simulierte Oberfläche / simulated interface
