<?php
/**
 * Datei / File: training.php
 * Zweck / Purpose: Bot-Training / Bot training
 * Erstellt / Created: 21.12.2026
 * Änderung / Change: 21.12.2026 | 1.5.0 | Erste Fassung / First release
 * Änderung / Change: 22.12.2026 | 1.6.5 | Konfiguration / Configuration
 */
require_once __DIR__ . '/version.php';
require_once __DIR__.'/config.php';
header('Cache-Control: no-cache');
header('Content-Type: text/html; charset=UTF-8');
?>
<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Training · Dame</title><script>window.dameConfig=<?= dameSettings() ?>;</script><link rel="stylesheet" href="benchmark/stil.css?v=<?= DAME_VERSION ?>">
<header><a id="backLink" href="index.php">← Zurück zu Dame</a><span>Version <?= DAME_VERSION ?></span></header>
<h1>Bot-Training</h1>
<p>Der Bot verändert jeweils ein Gewicht und spielt gegen sein bisheriges Modell. Jede Eröffnung wird mit beiden Farben gespielt.</p>
<main><form id="setup">
<h2>Trainingslauf</h2>
<label>Variante<select id="kind"><option value="de">Deutsche Dame</option><option value="int">Internationale Dame</option><option value="en">Englische Dame</option></select></label>
<fieldset id="options">
<label>Partien (40 bis <?= number_format(DAME_PUBLIC['maxGames'],0,',','.') ?>)<input id="games" type="number" min="40" max="<?= DAME_PUBLIC['maxGames'] ?>" step="40" value="<?= DAME_PUBLIC['trainingGames'] ?>" required></label>
<label>Startseed<input id="seed" type="number" min="0" max="4294967295" value="<?= DAME_PUBLIC['seed'] ?>" required></label>
</fieldset>
<button id="start">Training starten</button>
<div class="two"><button type="button" id="pause">Pause</button><button type="button" id="stop">Beenden</button></div>
<p id="storage" role="alert"></p>
<small>Je Runde 20 Testpartien und 20 weitere zur Kontrolle auf Stufe Mittel. Nur bei mehr als 50 % der Punkte in beiden Gruppen wird die Änderung übernommen.</small>
</form>
<section><article>
<div class="row"><h2 id="status" role="status">Bereit</h2><button id="export">JSON speichern</button></div>
<progress id="progress" value="0" max="<?= DAME_PUBLIC['trainingGames'] ?>"></progress>
<div class="row"><strong id="counter"></strong><span id="accepted"></span></div>
<p id="detail"></p>
<table><thead><tr><th>Bewertung</th><th>Standard</th><th>Gelernt</th><th>Test</th></tr></thead><tbody id="weights"></tbody></table>
<small id="last"></small>
</article><article>
<h2>Modell im Spiel</h2>
<p id="model"></p>
<div class="two"><button id="apply">Modell aktivieren</button><button id="reset">Standard nutzen</button></div>
<p>Gilt ab dem nächsten Laden für beide Farben auf Mittel und Schwer. Der Benchmark behält seine festen Vergleichswerte.</p>
</article></section></main>
<script src="js/regeln.js?v=<?= DAME_VERSION ?>"></script>
<script src="bots/suche.js?v=<?= DAME_VERSION ?>"></script>
<script src="benchmark/turnier.js?v=<?= DAME_VERSION ?>"></script>
<script src="benchmark/lernen.js?v=<?= DAME_VERSION ?>"></script>
<script src="benchmark/training.js?v=<?= DAME_VERSION ?>"></script></html>
