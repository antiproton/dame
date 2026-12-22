<?php
/**
 * File: online.php
 * Purpose: Public games
 * Change: 22.12.2026 | 1.6.1 | Lobby
 * Created: 22.12.2026
 * Change: 22.12.2026 | 1.6.0 | First release
 * Change: 22.12.2026 | 1.6.2 | Online resignation
 * Change: 22.12.2026 | 1.6.3 | Presence
 * Change: 22.12.2026 | 1.6.4 | Game chat and expiry
 * Change: 22.12.2026 | 1.6.5 | Configuration
 * Change: 22.12.2026 | 1.6.6 | English interface and documentation
 * Change: 22.12.2026 | 1.6.7 | German and English interface
 * Change: 22.12.2026 | 1.6.8 | Post-game actions and rematches
 */
require_once __DIR__.'/version.php';
require_once __DIR__.'/config.php';
header('Cache-Control: no-store');
header('Referrer-Policy: no-referrer');
?>
<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Online game · Dame</title><script>window.dameConfig=<?= dameSettings() ?>;</script>
<link rel="stylesheet" href="css/language.css?v=<?= DAME_VERSION ?>">
<link rel="stylesheet" href="css/dame.css?v=<?= DAME_VERSION ?>">
<style>
header{flex-wrap:wrap;gap:12px}a,#status{color:#ffd595}a{text-decoration:none}
#lobby{width:500px;max-width:94vw;max-height:92vh;overflow:auto}
#lobby::backdrop{background:#160b10dc}
#offers{max-height:28vh;overflow:auto;margin:12px 0}
#offers div{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 0;border-bottom:1px solid #ffffff20}
#offers button{color:#ffd595}#offers small{display:block;color:#dfcbc6}
#lobby h2{margin-bottom:10px}#lobby h3{margin:18px 0 0}
#lobbyError{color:#ffbeac}#lobby .gold{margin-top:12px}p{line-height:1.55;color:#ebd5ce}
input{width:100%;padding:10px;background:#1b1116;color:inherit;border:1px solid #ffffff30;border-radius:8px}
#connection{color:#ffd595;text-align:center}#board button{cursor:default}#board .can,#board .target{cursor:pointer}
#copy,#resume{width:100%;margin-top:10px}#status{line-height:1.45}#history{max-height:160px;overflow:auto;line-height:1.8}
#match{--size:min(94vw,610px,72vh)}#lobby select{margin-top:8px}
#resign,#confirmLoss{color:#ffb6a8;border-color:#e48a7759}
#resign{width:100%}
#messages{max-height:145px;overflow:auto;overflow-wrap:anywhere;font-size:14px;line-height:1.5;margin:10px 0}
#messages div{padding:4px 0}#messages strong{color:#ffd595}#messages .mine strong{color:#abe3c0}
#chatForm{display:flex;gap:6px}#message{min-width:0;font:inherit;font-size:16px}
#chatError{color:#ffbeac}#chatBox small{display:block;margin-top:8px;line-height:1.4}
#smileys{display:flex;flex-wrap:wrap;gap:3px;margin-top:8px}
#smileys button{padding:3px 4px;font-size:20px;line-height:1.3;border:0;background:transparent}
#smileys button:hover,#smileys button:focus-visible{background:#ffffff20}
#chatError:empty{display:none}
</style>
<svg style="display:none"><symbol id="c" viewBox="0 0 24 24"><path d="M4 17 2 6l6 5 4-8 4 8 6-5-2 11Z M5 21h14"/></symbol></svg>
<header><h1><svg><use href="#c"/></svg>Dame · Online</h1><a href="index.php">← Local game</a><a href="online.php">Lobby</a><span data-language></span></header>
<div class="presence" data-presence title="Online counts browser profiles. Active games have both players present.">
<span>Online <b data-online>–</b></span><span>Active games <b data-active>–</b></span><span>Waiting players <b data-waiting>–</b></span>
</div>
<p id="connection" role="alert"></p>
<dialog id="lobby" aria-labelledby="title">
<span data-language></span><h2 id="title">Open games</h2>
<div class="presence" data-presence title="Online counts browser profiles. Active games have both players present.">
<span>Online <b data-online>–</b></span><span>Active games <b data-active>–</b></span><span>Waiting players <b data-waiting>–</b></span>
</div>
<div id="offers">Looking for open games …</div>
<p id="lobbyError" role="alert"></p>
<h3>Host a game</h3>
<p id="intro">You play White. Anyone in this lobby can join as Red.</p>
<label for="kind">Variant</label>
<select id="kind"><option value="de">German checkers · 8×8</option><option value="int">International draughts · 10×10</option><option value="en">English checkers · 8×8</option></select>
<button class="gold" id="start" disabled>Create public game</button>
<button id="resume" hidden>Resume last game</button>
<p>Return using the same browser and site address. Your seat is linked to your browser data.</p>
<a href="index.php">← Back to local game</a></dialog>
<main id="match" hidden><section>
<div class="player"><i id="other"></i><span id="opponent"></span><small id="away"></small></div>
<div id="board"></div>
<div class="player"><i id="mine"></i><span id="you"></span><small id="home"></small></div>
</section><aside><article>
<h2 id="discipline"></h2><p id="status" role="status"></p>
<div id="invite"><p id="waiting">Your game is visible in the lobby. Keep this window open.</p>
<button id="cancel">Withdraw offer</button></div>
<button id="resign" hidden>Resign</button>
<button id="summary" hidden>Game summary</button>
</article><article id="chatBox" hidden><h2>Game chat</h2>
<div id="messages" role="log" aria-label="Messages"></div>
<form id="chatForm"><input id="message" aria-label="Message" placeholder="Message …"  autocomplete="off" required><button id="send">Send</button></form>
<small id="chatError" role="alert"></small>
<div id="smileys" role="group" aria-label="Smileys"></div></article>
<article><h2>Move history</h2><div id="history"></div></article></aside></main>
<dialog id="confirmResign" aria-labelledby="question">
<h2 id="question">Resign this game?</h2>
<p id="consequence"></p>
<div class="row"><button id="keepPlaying" autofocus>Keep playing</button><button id="confirmLoss">Resign</button></div>
</dialog>
<dialog id="result"><h2 id="winner"></h2><p id="stats"></p><p id="rematchStatus" role="status"></p>
<button class="gold" id="rematch">Next game</button>
<div class="row"><button id="closeResult" autofocus>View board</button><button id="leave">End game</button></div></dialog>
<footer>Dame · Version <?= DAME_VERSION ?> · Online</footer>
<script src="online/presence.js?v=<?= DAME_VERSION ?>"></script>
<script src="online/game.js?v=<?= DAME_VERSION ?>"></script><script defer src="js/language.js?v=<?= DAME_VERSION ?>"></script></html>
