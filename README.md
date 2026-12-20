# Dame / Checkers

[Beispielseite / Live demo](https://netreal.de/dame/) · [Spiel herunterladen / Download](https://github.com/antiproton/dame/archive/refs/heads/main.zip)

## Deutsch

Version 1.2.0 speichert Partie und Spielfeldgröße automatisch im selben Browser auf derselben Website. „Neue Partie“ oder ein Moduswechsel ersetzt die Partie. Dafür muss der lokale Browser-Speicher verfügbar sein.

Öffne `index.html` direkt im Browser. Wähle **Mensch vs. Bot** oder **Bot vs. Bot**. Weiß beginnt. Klicke auf einen Stein und dann auf ein markiertes Ziel. Im Bot-Duell lässt sich das Zugtempo ändern.

Auf dem 8×8-Brett schlagen einfache Steine vorwärts. Schlagen und Weiterschlagen sind Pflicht. Die vollständigen Regeln stehen im Spiel. Drei Spielstärken, Pause, Rücknahme und Zugverlauf sind verfügbar.

## English

Version 1.2.0 saves the game and board size in the same browser on the same site when local storage is available. Starting a new game or switching modes replaces the saved game.

Open `index.html` in a browser. Choose **Mensch vs. Bot** (human vs. bot) or **Bot vs. Bot**. White starts. Select a piece and then a highlighted square. You can adjust the speed in bot matches.

On this 8×8 board, men capture forward. Captures and follow-up jumps are mandatory. The German interface includes the full rules, three difficulty levels, pause, undo and move history.

## Tests

`node test.js` — Regeltests und zwölf Bot-Partien / Rule checks and twelve bot games.
