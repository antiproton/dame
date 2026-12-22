<?php
/**
 * Datei / File: benchmark.php
 * Zweck / Purpose: Bot-Turniere und Auswertung / Bot tournaments and results
 * Projekt / Project: Dame – Dr. R. Urban & ChatGPT
 * PHP-Datei erstellt / PHP file created: 21.12.2026
 * Ursprung / Original: benchmark.html, 20.12.2026 (Git)
 * Änderung / Change: 21.12.2026 | 1.4.2 | HTML → PHP, zentrale Version / shared version
 * Änderung / Change: 21.12.2026 | 1.4.5 | Ergebnisfenster und Cache / Result dialog and cache
 * Änderung / Change: 22.12.2026 | 1.6.5 | Konfiguration / Configuration
 */
require_once __DIR__ . '/version.php';
require_once __DIR__.'/config.php';
header('Cache-Control: no-cache');
header('Content-Type: text/html; charset=UTF-8');
?>
<!doctype html><html lang="de" data-version="<?= DAME_VERSION ?>"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Bot-Benchmark · Dame</title><script>window.dameConfig=<?= dameSettings() ?>;</script><link rel="stylesheet" href="benchmark/stil.css?v=<?= DAME_VERSION ?>">
<header><a href="index.php">← Zurück zu Dame</a><span>Version <?= DAME_VERSION ?></span></header>
<h1>Bot-Benchmark</h1>
<p>Eine Eröffnung, zwei Partien mit Farbwechsel. Jeder Sieg zählt einen Punkt, jedes Remis einen halben.</p>
<main><form id="setup"><fieldset id="settings">
<h2>Turnier</h2>
<label>Variante<select id="discipline"><option value="de">Deutsche Dame · 8×8</option><option value="int">Internationale Dame · 10×10</option><option value="en">Englische Dame · 8×8</option></select></label>
<label>Bot 1 · zuerst Weiß<select id="first"></select></label>
<label>Bot 2 · zuerst Rot<select id="second"></select></label>
<div class="two"><label>Partien<input id="games" type="number" value="<?= DAME_PUBLIC['benchmarkGames'] ?>" step="2" min="2" max="<?= DAME_PUBLIC['maxGames'] ?>" required></label>
<label>Startseed<input id="seed" type="number" min="0" max="4294967295" value="<?= DAME_PUBLIC['seed'] ?>" required></label></div>
<div class="two"><label>Tiefe für B<select id="depth"><option>2</option><option selected>3</option><option>4</option><option>5</option></select></label>
<label>Zeit für B<select id="budget"><option value="0">Unbegrenzt</option><option value="10">10 ms</option><option value="50">50 ms</option><option value="200">200 ms</option></select></label></div>
<small id="tip"></small></fieldset>
<button id="start">Turnier starten</button>
<div class="two"><button type="button" id="pause" disabled>Pause</button><button type="button" id="stop" disabled>Stoppen</button></div>
</form>
<section><article><div class="row"><h2>Fortschritt</h2><strong id="status" role="status">Bereit</strong></div>
<progress id="bar" max="100" value="0"></progress><div class="row"><span id="counter"></span><span id="elapsed"></span></div>
</article><article><div class="row"><h2>Ergebnisse</h2><button id="export" disabled>JSON speichern</button></div>
<table><thead><tr><th>Messwert</th><th id="one">Bot 1</th><th id="two">Bot 2</th></tr></thead><tbody id="rows"></tbody></table>
<p id="rating"></p><small id="saved"></small></article></section></main>
<details><summary>Wie wird gemessen?</summary>
<p>A ist die feste Referenz aus Dame 1.4.0 auf Stufe Mittel (Tiefe 3, 1.500 interne Elo). B bewertet zusätzlich Zentrum, Grundreihe, Deckung und im Endspiel den Weg zur Dame und den Abstand zum Gegner. R zieht zufällig. Die Ergebnisse messen die Leistung gegen den gewählten Gegner.</p>
<p>Jeder Paar-Seed erzeugt sechs zufällige Halbzüge. Beide Partien beginnen mit derselben Zugfolge. Die Statistik zählt ab dem siebten Halbzug, einschließlich aller Sprünge pro Zug. Knoten sind Aufrufe der Suchfunktion. Das optionale Zeitbudget gilt pro Entscheidung für B, auch bei Folgesprüngen.</p>
<p>Elo-Differenz = 400 × log₁₀(p / (1 − p)) für die Punktequote p. Die 95-%-Grenzen nutzen die Hoeffding-Ungleichung für unabhängige Paare bei festem Stichprobenumfang. Bei Zwischenständen sind sie nur eine Orientierung. Eine reine Sieg- oder Niederlagenserie liefert keinen endlichen Elo-Wert.</p>
<p>Bis zu 50.000 Partien. Der letzte Stand bleibt lokal gespeichert, solange der Browser Speicher zulässt. Ein neues Turnier ersetzt ihn. Für lange Läufe das Fenster offen lassen.</p></details>
<script src="js/regeln.js?v=<?= DAME_VERSION ?>"></script><script src="bots/suche.js?v=<?= DAME_VERSION ?>"></script><script src="benchmark/turnier.js?v=<?= DAME_VERSION ?>"></script><script src="benchmark/anzeige.js?v=<?= DAME_VERSION ?>"></script></html>
