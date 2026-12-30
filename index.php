<?php
/**
 * File: index.php
 * Purpose: Checkers and variant selection
 * Project: Dame – Dr. R. Urban & ChatGPT
 * PHP file created: 21.12.2026
 * Original: index.html, 20.12.2026 (Git)
 * Change: 21.12.2026 | 1.4.2 | shared version
 * Change: 21.12.2026 | 1.4.3 | Game summary
 * Change: 21.12.2026 | 1.4.4 | King vs king draw
 * Change: 21.12.2026 | 1.4.5 | Result dialog and cache
 * Change: 21.12.2026 | 1.5.0 | Bot training
 * Change: 22.12.2026 | 1.6.0 | Online games
 * Change: 22.12.2026 | 1.6.1 | Public lobby
 * Change: 22.12.2026 | 1.6.3 | Presence
 * Change: 22.12.2026 | 1.6.5 | Configuration
 * Change: 22.12.2026 | 1.6.6 | English interface and documentation
 * Change: 22.12.2026 | 1.6.7 | German and English interface
 * Change: 22.12.2026 | 1.6.8 | Post-game actions and rematches
 * Change: 24.12.2026 | 1.6.9 | Home page game offers
 * Change: 24.12.2026 | 1.6.11 | Opening announcement
 * Change: 24.12.2026 | 1.6.12 | Sound button shows the next action
 * Change: 25.12.2026 | 1.6.14 | Offer button and data directory
 * Change: 25.12.2026 | 1.6.15 | Shared move sounds
 * Change: 25.12.2026 | 1.6.16 | Collapsible history and turn indicator
 * Change: 25.12.2026 | 1.6.17 | Turn indicator in player rows
 * Change: 25.12.2026 | 1.6.18 | Collapse move history by default
 * Change: 29.12.2026 | 1.7.0 | Online Dame home page
 * Change: 29.12.2026 | Add Online Dame favicon
 * Change: 30.12.2026 | 1.7.2 | Live player counts
 * Change: 30.12.2026 | 1.7.3 | Match public offers by variant
 */
require_once __DIR__ . '/version.php';
require_once __DIR__.'/config.php';
header('Cache-Control: no-cache');
header('Content-Type: text/html; charset=UTF-8');
$home=!isset($_GET['play'])&&!isset($_GET['v']);
?>
<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Online Dame</title>
<link rel="icon" type="image/svg+xml" href="favicon.svg?v=<?= DAME_VERSION ?>">
<script>window.dameConfig=<?= dameSettings() ?>;</script>
<link rel="stylesheet" href="css/language.css?v=<?= DAME_VERSION ?>">
<link rel="stylesheet" href="css/dame.css?v=<?= DAME_VERSION ?>">
<?php if($home): require __DIR__.'/home.php'; else: ?>
<svg style="display:none"><symbol id="c" viewBox="0 0 24 24"><path d="M4 17 2 6l6 5 4-8 4 8 6-5-2 11Z M5 21h14"/></symbol></svg>
<header><h1><a style="color:inherit;text-decoration:none;font-size:22px" href="index.php">← Online Dame</a></h1><button id="sound" aria-pressed="true" onclick="toggleSound()">Sound off</button><button onclick="rules.showModal()"><svg viewBox="0 0 24 24"><path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/></svg>Rules</button><div class="sizing"><label for="sizeSlider">Board size <output id="sizeValue" for="sizeSlider"></output></label>
<input id="sizeSlider" type="range" min="260" max="<?= DAME_PUBLIC['boardMax'] ?>" step="1" value="560"></div><span data-language></span></header>
<div class="presence" data-presence title="Online counts browser profiles. Active games have both players present.">
<span>Players online <b data-online>–</b></span><span>Active games <b data-active>–</b></span><button id="waitingPlayers" aria-haspopup="dialog">Waiting players <b data-waiting>–</b></button>
</div>
<main><section><div class="player"><i></i><span id="red"></span><small id="rc"></small><em id="rt"></em></div><div id="board"></div><div class="player"><i class="white"></i><span id="ivory"></span><small id="wc"></small><em id="wt"></em></div></section>
<aside><article><h2>Game</h2><select aria-label="Variant" id="variant" style="width:100%;margin-bottom:12px"><option value="de">German checkers · 8×8</option><option value="int">International draughts · 10×10</option><option value="en">English checkers · 8×8</option></select><label>Game mode</label><div class="pair"><button id="human" onclick="mode(false)">Human vs. Bot</button><button id="bots" onclick="mode(true)">Bot vs. Bot</button></div>
<button type="button" id="makeOffer" aria-haspopup="dialog">Create online game offer</button>
<button type="button" id="resumeOnline" hidden>Resume online game</button>
<small id="offerNotice" role="status"></small>
<label for="level">Difficulty</label><select id="level"><option value="1">Easy</option><option value="3" selected>Medium</option><option value="5">Hard</option></select>
<small hidden id="modelInfo">Trained model · Medium and Hard</small>

<div role="status" id="storageWarning" hidden>Browser storage unavailable. Reloading will clear this game.</div>
<div id="tempo" hidden><label for="speed">Move speed</label><select id="speed"><option value="2000">Slow</option><option value="950" selected>Normal</option><option value="270">Fast</option></select></div>
<button class="gold" onclick="resetGame()"><svg viewBox="0 0 24 24"><path d="M3 11a9 9 0 1 1 2 7M3 4v7h7"/></svg>New game</button>
<div class="row"><button id="undo" onclick="back()"><svg viewBox="0 0 24 24"><path d="m8 4-6 6 6 6M2 10h13a6 6 0 0 1 6 6v3"/></svg>Undo</button><button id="pause" onclick="paused=!paused;draw()"></button></div><div id="hint" role="status"></div><button hidden id="showResult">Game summary</button></article>
<article>
<details class="moves" ontoggle="if(this.open) this.lastElementChild.scrollTop=this.lastElementChild.scrollHeight">
<summary><span>Move history</span><span id="count"></span></summary>
<div id="log"></div>
</details>
</article></aside></main>
<footer>Dame · Version <?= DAME_VERSION ?> · Created by ChatGPT and Dr. R. Urban · <a style="color:#ffd595" href="benchmark.php">Bot benchmark</a> · <a style="color:#ffd595" href="training.php">Training</a></footer>
<div id="resultShade" hidden></div>
<dialog id="resultDialog" aria-labelledby="resultTitle" aria-describedby="reason">
 <div id="matchType"></div>
 <h2 id="resultTitle"></h2>
 <p id="reason"></p>
 <table>
  <thead><tr><th>Game summary</th><th>White</th><th>Red</th></tr></thead>
  <tbody id="resultStats"></tbody>
 </table>
 <p id="lastMove"></p>
 <button class="gold" id="restartGame">Next game</button>
 <div class="row"><button id="reviewGame" autofocus>View board</button><button id="finishGame">End game</button></div>
</dialog>
<?php endif ?>
<dialog id="offerForm" aria-labelledby="createTitle">
<h2 id="createTitle">Create online game offer</h2>
<p>Matching offers start automatically. The first player plays White, the second Red.</p>
<label for="offerKind">Variant</label>
<select id="offerKind"><option value="de">German checkers · 8×8</option><option value="int">International draughts · 10×10</option><option value="en">English checkers · 8×8</option></select>
<button class="gold" id="publish">Publish offer</button>
<button id="cancelForm">Cancel</button><p id="createError" role="alert"></p>
</dialog>
<dialog id="openOffers" aria-labelledby="offersTitle">
<h2 id="offersTitle">Open game offers</h2>
<div id="offers"></div><p role="alert" id="joinError"></p>
<button id="closeOffers">Close</button>
</dialog>
<dialog id="rules"><h2>Game rules</h2><p>White starts at the bottom and moves first. Men move one square diagonally forward and capture by jumping forward.</p><p>Captures are mandatory. Choose any available capture, then keep jumping with the same piece until no further capture is possible.</p><p>A man reaching the far rank becomes a king and ends its turn. Kings move any distance diagonally and land immediately beyond a captured piece.</p><p>A player with no legal move loses. House rules for all variants: The game is drawn if only two opposing kings remain and neither can capture, if the same position occurs three times with the same side to move, or after 80 turns without a capture or promotion.</p><button class="gold" onclick="rules.close()">Got it</button></dialog>
<script type="text/javascript" src="js/announcement.js?v=<?= DAME_VERSION ?>"></script>
<script type="text/javascript" src="online/presence.js?v=<?= DAME_VERSION ?>"></script>
<script src="js/rule-text.js?v=<?= DAME_VERSION ?>"></script>
<?php if(!$home): ?>
<script src="js/move-sounds.js?v=<?= DAME_VERSION ?>"></script>
<script src="js/rules.js?v=<?= DAME_VERSION ?>"></script>
<script src="bots/search.js?v=<?= DAME_VERSION ?>"></script>
<script src="bots/white/bot.js?v=<?= DAME_VERSION ?>"></script>
<script src="bots/red/bot.js?v=<?= DAME_VERSION ?>"></script>
<script src="js/game.js?v=<?= DAME_VERSION ?>"></script>
<?php endif ?>
<script defer src="online/offers.js?v=<?= DAME_VERSION ?>"></script>
<script defer src="js/language.js?v=<?= DAME_VERSION ?>"></script></html>
