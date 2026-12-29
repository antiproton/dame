<?php
/**
 * File: training.php
 * Purpose: Bot training
 * Created: 21.12.2026
 * Change: 21.12.2026 | 1.5.0 | First release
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
<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Training · Dame</title>
<link rel="icon" type="image/svg+xml" href="favicon.svg?v=<?= DAME_VERSION ?>">
<script>window.dameConfig=<?= dameSettings() ?>;</script><link rel="stylesheet" href="css/language.css?v=<?= DAME_VERSION ?>">
<link rel="stylesheet" href="benchmark/style.css?v=<?= DAME_VERSION ?>">
<header><a id="backLink" href="index.php">← Back to Dame</a><span>Version <?= DAME_VERSION ?></span><span data-language></span></header>
<h1>Bot training</h1>
<p>The bot changes one weight at a time and plays against its previous model. Each opening is played with both colors.</p>
<main><form id="setup">
<h2>Training run</h2>
<label>Variant<select id="kind"><option value="de">German checkers</option><option value="int">International draughts</option><option value="en">English checkers</option></select></label>
<fieldset id="options">
<label>Games (40 to <?= number_format(DAME_PUBLIC['maxGames'],0,'.',',') ?>)<input id="games" type="number" min="40" max="<?= DAME_PUBLIC['maxGames'] ?>" step="40" value="<?= DAME_PUBLIC['trainingGames'] ?>" required></label>
<label>Seed<input id="seed" type="number" min="0" max="4294967295" value="<?= DAME_PUBLIC['seed'] ?>" required></label>
</fieldset>
<button id="start">Start training</button>
<div class="two"><button type="button" id="pause">Pause</button><button type="button" id="stop">Stop</button></div>
<p id="storage" role="alert"></p>
<small>Each round uses 20 test games and 20 validation games on Medium. The new weight must score over 50% in both sets.</small>
</form>
<section><article>
<div class="row"><h2 id="status" role="status">Ready</h2><button id="export">Export JSON</button></div>
<progress id="progress" value="0" max="<?= DAME_PUBLIC['trainingGames'] ?>"></progress>
<div class="row"><strong id="counter"></strong><span id="accepted"></span></div>
<p id="detail"></p>
<table><thead><tr><th>Feature</th><th>Default</th><th>Trained</th><th>Test</th></tr></thead><tbody id="weights"></tbody></table>
<small id="last"></small>
</article><article>
<h2>In-game model</h2>
<p id="model"></p>
<div class="two"><button id="apply">Activate model</button><button id="reset">Use defaults</button></div>
<p>Applies to both colors on Medium and Hard after reloading the game. Benchmark weights stay fixed.</p>
</article></section></main>
<script src="js/rules.js?v=<?= DAME_VERSION ?>"></script>
<script src="bots/search.js?v=<?= DAME_VERSION ?>"></script>
<script src="benchmark/tournament.js?v=<?= DAME_VERSION ?>"></script>
<script src="benchmark/learning.js?v=<?= DAME_VERSION ?>"></script>
<script src="benchmark/training.js?v=<?= DAME_VERSION ?>"></script><script defer src="js/language.js?v=<?= DAME_VERSION ?>"></script></html>
