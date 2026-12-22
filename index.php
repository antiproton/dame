<?php
/**
 * Datei / File: index.php
 * Zweck / Purpose: Dame-Spiel und Variantenwahl / Checkers and variant selection
 * Projekt / Project: Dame – Dr. R. Urban & ChatGPT
 * PHP-Datei erstellt / PHP file created: 21.12.2026
 * Ursprung / Original: index.html, 20.12.2026 (Git)
 * Änderung / Change: 21.12.2026 | 1.4.2 | HTML → PHP, zentrale Version / shared version
 * Änderung / Change: 21.12.2026 | 1.4.3 | Partieübersicht / Game summary
 * Änderung / Change: 21.12.2026 | 1.4.4 | Remis bei Dame gegen Dame / King vs king draw
 * Änderung / Change: 21.12.2026 | 1.4.5 | Ergebnisfenster und Cache / Result dialog and cache
 * Änderung / Change: 21.12.2026 | 1.5.0 | Bot-Training / Bot training
 * Änderung / Change: 22.12.2026 | 1.6.0 | Online-Partien / Online games
 * Änderung / Change: 22.12.2026 | 1.6.1 | Öffentliche Lobby / Public lobby
 * Änderung / Change: 22.12.2026 | 1.6.3 | Anwesenheit / Presence
 * Änderung / Change: 22.12.2026 | 1.6.5 | Konfiguration / Configuration
 */
require_once __DIR__ . '/version.php';
require_once __DIR__.'/config.php';
header('Cache-Control: no-cache');
header('Content-Type: text/html; charset=UTF-8');
?>
<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Dame</title><script>window.dameConfig=<?= dameSettings() ?>;</script>
<link rel="stylesheet" href="css/dame.css?v=<?= DAME_VERSION ?>">
<svg style="display:none"><symbol id="c" viewBox="0 0 24 24"><path d="M4 17 2 6l6 5 4-8 4 8 6-5-2 11Z M5 21h14"/></symbol></svg>
<header><h1><svg><use href="#c"/></svg>Dame</h1><button id="sound" aria-pressed="true" onclick="toggleSound()">Ton an</button><button onclick="rules.showModal()"><svg viewBox="0 0 24 24"><path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/></svg>Spielregeln</button><div class="sizing"><label for="sizeSlider">Spielfeldgröße <output id="sizeValue" for="sizeSlider"></output></label>
<input id="sizeSlider" type="range" min="260" max="<?= DAME_PUBLIC['boardMax'] ?>" step="1" value="560"></div></header>
<div class="presence" data-presence title="Online zählt Browserprofile. Aktiv sind Partien mit zwei anwesenden Spielern.">
<span>Online <b data-online>–</b></span><span>Aktive Partien <b data-active>–</b></span><span>Wartende Spieler <b data-waiting>–</b></span>
</div>
<main><section><div class="player"><i></i><span id="red"></span><small id="rc"></small><em id="rt"></em></div><div id="board"></div><div class="player"><i class="white"></i><span id="ivory"></span><small id="wc"></small><em id="wt"></em></div></section>
<aside><article><h2>Partie</h2><select aria-label="Variante" id="variant" style="width:100%;margin-bottom:12px"><option value="de">Deutsche Dame · 8×8</option><option value="int">Internationale Dame · 10×10</option><option value="en">Englische Dame · 8×8</option></select><label>Spielmodus</label><div class="pair"><button id="human" onclick="mode(false)">Mensch vs. Bot</button><button id="bots" onclick="mode(true)">Bot vs. Bot</button></div>
<a id="onlineLink" style="display:block;text-align:center;padding:11px;color:#ffd595;border:1px solid #ffffff30;border-radius:9px;text-decoration:none;margin-top:8px" href="online.php">Mensch vs. Mensch · Lobby</a>
<label for="level">Spielstärke</label><select id="level"><option value="1">Leicht</option><option value="3" selected>Mittel</option><option value="5">Schwer</option></select>
<small hidden id="modelInfo">Trainiertes Modell · Mittel und Schwer</small>

<div role="status" id="storageWarning" hidden>Browser-Speicher nicht verfügbar. Die Partie bleibt nur bis zum Neuladen erhalten.</div>
<div id="tempo" hidden><label for="speed">Zugtempo</label><select id="speed"><option value="2000">Langsam</option><option value="950" selected>Normal</option><option value="270">Schnell</option></select></div>
<button class="gold" onclick="resetGame()"><svg viewBox="0 0 24 24"><path d="M3 11a9 9 0 1 1 2 7M3 4v7h7"/></svg>Neue Partie</button>
<div class="row"><button id="undo" onclick="back()"><svg viewBox="0 0 24 24"><path d="m8 4-6 6 6 6M2 10h13a6 6 0 0 1 6 6v3"/></svg>Zurück</button><button id="pause" onclick="paused=!paused;draw()"></button></div><div id="hint" role="status"></div><button hidden id="showResult">Partieübersicht</button></article>
<article><div class="row"><h2>Zugverlauf</h2><span id="count"></span></div><div id="log"></div></article></aside></main>
<footer>Dame · Version <?= DAME_VERSION ?> · Erstellt von ChatGPT mit Dr. R. Urban · <a style="color:#ffd595" href="benchmark.php">Bot-Benchmark</a> · <a style="color:#ffd595" href="training.php">Training</a></footer>
<div id="resultShade" hidden></div>
<dialog id="resultDialog" aria-labelledby="resultTitle" aria-describedby="reason">
 <div id="matchType"></div>
 <h2 id="resultTitle"></h2>
 <p id="reason"></p>
 <table>
  <thead><tr><th>Partieübersicht</th><th>Weiß</th><th>Rot</th></tr></thead>
  <tbody id="resultStats"></tbody>
 </table>
 <p id="lastMove"></p>
 <div class="row"><button id="reviewGame" autofocus>Brett ansehen</button><button class="gold" id="restartGame">Neue Partie</button></div>
</dialog>
<dialog id="rules"><h2>Unsere Spielregeln</h2><p>Weiß beginnt unten. Ein einfacher Stein zieht ein Feld schräg vorwärts und schlägt vorwärts durch Überspringen.</p><p>Schlagen ist Pflicht. Bei mehreren Möglichkeiten wählst du frei. Kann derselbe Stein weiterschlagen, muss er das tun.</p><p>Am gegenüberliegenden Rand wird der Stein zur Dame. Der Zug endet dort. Damen ziehen diagonal beliebig weit und landen beim Schlagen direkt hinter dem übersprungenen Stein.</p><p>Wer keinen Zug mehr hat, verliert. Hausregel für alle Varianten: Bleibt auf jeder Seite nur eine Dame und kann keine der beiden sofort schlagen, endet die Partie remis. Dreimal dieselbe Stellung mit gleicher Zugfarbe oder 80 Halbzüge ohne Schlag oder Beförderung ergeben ein Remis.</p><button class="gold" onclick="rules.close()">Verstanden</button></dialog>
<script type="text/javascript" src="online/presence.js?v=<?= DAME_VERSION ?>"></script>
<script src="js/regeln.js?v=<?= DAME_VERSION ?>"></script>
<script src="bots/suche.js?v=<?= DAME_VERSION ?>"></script>
<script src="bots/weiss/bot.js?v=<?= DAME_VERSION ?>"></script>
<script src="bots/rot/bot.js?v=<?= DAME_VERSION ?>"></script>
<script src="js/spiel.js?v=<?= DAME_VERSION ?>"></script>
</html>
