<?php
/**
 * File: benchmark.php
 * Purpose: Bot tournaments and results
 * Project: Dame – Dr. R. Urban & ChatGPT
 * PHP file created: 21.12.2026
 * Original: benchmark.html, 20.12.2026 (Git)
 * Change: 21.12.2026 | 1.4.2 | shared version
 * Change: 21.12.2026 | 1.4.5 | Result dialog and cache
 * Change: 22.12.2026 | 1.6.5 | Configuration
 * Change: 22.12.2026 | 1.6.6 | English interface and documentation
 * Change: 22.12.2026 | 1.6.7 | German and English interface
 * Change: 29.12.2026 | Add Online Dame favicon
 */
require_once __DIR__ . '/version.php';
require_once __DIR__.'/config.php';
header('Cache-Control: no-cache');
header('Content-Type: text/html; charset=UTF-8');
?>
<!doctype html><html lang="en" data-version="<?= DAME_VERSION ?>"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Bot benchmark · Dame</title>
<link rel="icon" type="image/svg+xml" href="favicon.svg?v=<?= DAME_VERSION ?>">
<script>window.dameConfig=<?= dameSettings() ?>;</script><link rel="stylesheet" href="css/language.css?v=<?= DAME_VERSION ?>">
<link rel="stylesheet" href="benchmark/style.css?v=<?= DAME_VERSION ?>">
<header><a href="index.php">← Back to Dame</a><span>Version <?= DAME_VERSION ?></span><span data-language></span></header>
<h1>Bot benchmark</h1>
<p>Each opening is played twice with colors reversed. A win scores one point and a draw scores half a point.</p>
<main><form id="setup"><fieldset id="settings">
<h2>Tournament</h2>
<label>Variant<select id="discipline"><option value="de">German checkers · 8×8</option><option value="int">International draughts · 10×10</option><option value="en">English checkers · 8×8</option></select></label>
<label>Bot 1 · White first<select id="first"></select></label>
<label>Bot 2 · Red first<select id="second"></select></label>
<div class="two"><label>Games<input id="games" type="number" value="<?= DAME_PUBLIC['benchmarkGames'] ?>" step="2" min="2" max="<?= DAME_PUBLIC['maxGames'] ?>" required></label>
<label>Seed<input id="seed" type="number" min="0" max="4294967295" value="<?= DAME_PUBLIC['seed'] ?>" required></label></div>
<div class="two"><label>Depth for B<select id="depth"><option>2</option><option selected>3</option><option>4</option><option>5</option></select></label>
<label>Time for B<select id="budget"><option value="0">Unlimited</option><option value="10">10 ms</option><option value="50">50 ms</option><option value="200">200 ms</option></select></label></div>
<small id="tip"></small></fieldset>
<button id="start">Start tournament</button>
<div class="two"><button type="button" id="pause" disabled>Pause</button><button type="button" id="stop" disabled>Stop</button></div>
</form>
<section><article><div class="row"><h2>Progress</h2><strong id="status" role="status">Ready</strong></div>
<progress id="bar" max="100" value="0"></progress><div class="row"><span id="counter"></span><span id="elapsed"></span></div>
</article><article><div class="row"><h2>Results</h2><button id="export" disabled>Export JSON</button></div>
<table><thead><tr><th>Metric</th><th id="one">Bot 1</th><th id="two">Bot 2</th></tr></thead><tbody id="rows"></tbody></table>
<p id="rating"></p><small id="saved"></small></article></section></main>
<details><summary>How are results calculated?</summary>
<p>A is the fixed 1.4.0 reference at depth 3 (1,500 internal Elo). B adds positional and endgame evaluation. R plays random moves.</p>
<p>Each pair starts with six seeded moves. Statistics start on move seven. Nodes count search calls. The time limit applies to each decision by B, including follow-up jumps.</p>
<p>Elo difference = 400 × log₁₀(p / (1 − p)), where p is the score fraction. The 95% Hoeffding interval assumes independent pairs and a fixed sample size. Interim estimates are provisional. A perfect or zero score has no finite Elo estimate.</p>
<p>Keep the tab open. Starting a new tournament replaces saved progress in this browser.</p></details>
<script src="js/rules.js?v=<?= DAME_VERSION ?>"></script><script src="bots/search.js?v=<?= DAME_VERSION ?>"></script><script src="benchmark/tournament.js?v=<?= DAME_VERSION ?>"></script><script src="benchmark/display.js?v=<?= DAME_VERSION ?>"></script><script defer src="js/language.js?v=<?= DAME_VERSION ?>"></script></html>
