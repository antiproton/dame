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
 * Change: 24.12.2026 | 1.6.9 | Home page game offers
 * Change: 24.12.2026 | 1.6.10 | Game audio notifications
 * Change: 24.12.2026 | 1.6.11 | Opening announcement
 * Change: 24.12.2026 | 1.6.12 | Sound button shows the next action
 * Change: 24.12.2026 | 1.6.13 | Read incoming chat messages aloud
 * Change: 25.12.2026 | 1.6.15 | Shared move sounds
 * Change: 25.12.2026 | 1.6.16 | Collapsible history and turn indicator
 * Change: 25.12.2026 | 1.6.17 | Turn indicator in player rows
 * Change: 25.12.2026 | 1.6.18 | Collapse move history by default
 * Change: 25.12.2026 | 1.6.19 | Show personal turn status above the board
 * Change: 25.12.2026 | 1.6.20 | Show turn and capture instructions only above the board
 * Change: 25.12.2026 | 1.6.21 | Optional peer-to-peer calls
 * Change: 25.12.2026 | 1.6.22 | Single call mode selector
 * Change: 25.12.2026 | 1.6.23 | Start with chat selection only
 * Change: 25.12.2026 | 1.6.24 | Full-width camera previews
 * Change: 25.12.2026 | 1.6.25 | Restore chat selection after hangup
 * Change: 25.12.2026 | 1.6.26 | Open text chat for both players
 * Change: 29.12.2026 | Add Online Dame favicon
 * Change: 30.12.2026 | 1.7.2 | Live player counts
 */
require_once __DIR__.'/version.php';
require_once __DIR__.'/config.php';
header('Cache-Control: no-store');
header('Referrer-Policy: no-referrer');
?>
<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Online game · Dame</title>
<link rel="icon" type="image/svg+xml" href="favicon.svg?v=<?= DAME_VERSION ?>">
<script>window.dameConfig=<?= dameSettings() ?>;</script>
<link rel="stylesheet" href="css/language.css?v=<?= DAME_VERSION ?>">
<link rel="stylesheet" href="css/dame.css?v=<?= DAME_VERSION ?>">
<style>
header{flex-wrap:wrap;gap:12px}a,#status{color:#ffd595}a{text-decoration:none}
p{line-height:1.55;color:#ebd5ce}
input{width:100%;padding:10px;background:#1b1116;color:inherit;border:1px solid #ffffff30;border-radius:8px}
#connection{color:#ffd595;text-align:center}#board button{cursor:default}#board .can,#board .target{cursor:pointer}
#status{line-height:1.45}#history{max-height:160px;overflow:auto;line-height:1.8}
#match{--size:min(94vw,610px,72vh)}
#resign,#confirmLoss{color:#ffb6a8;border-color:#e48a7759}
#resign{width:100%}
#readChat{flex:0 0 auto;font-size:13px;padding:8px}#speechNotice:empty{display:none}
#messages{max-height:145px;overflow:auto;overflow-wrap:anywhere;font-size:14px;line-height:1.5;margin:10px 0}
#messages div{padding:4px 0}#messages strong{color:#ffd595}#messages .mine strong{color:#abe3c0}
#chatForm{display:flex;gap:6px}#message{min-width:0;font:inherit;font-size:16px}
#chatError{color:#ffbeac}#chatBox small{display:block;margin-top:8px;line-height:1.4}
#smileys{display:flex;flex-wrap:wrap;gap:3px;margin-top:8px}
#smileys button{padding:3px 4px;font-size:20px;line-height:1.3;border:0;background:transparent}
#smileys button:hover,#smileys button:focus-visible{background:#ffffff20}
#chatError:empty{display:none}
#calls .row{margin-top:10px;flex-wrap:wrap}
#callMode{flex:1;min-width:120px;padding:10px}
#calls button{flex:1;padding:10px;min-width:100px}
#calls small{display:block;line-height:1.45;margin-top:8px;color:#ffd595}
#calls #callChoice{margin-top:0}
#calls .row:not(:has(button:not([hidden]))){margin-top:0}
#calls [hidden]{display:none}
#screens{display:grid;grid-template-columns:minmax(0,1fr);gap:10px;margin:12px 0}
#screens video{width:100%;display:block;border-radius:10px;background:#1f1316}
#screens #selfVideo{transform:scaleX(-1)}
#hangup{color:#ffb6ab}
</style>
<svg style="display:none"><symbol id="c" viewBox="0 0 24 24"><path d="M4 17 2 6l6 5 4-8 4 8 6-5-2 11Z M5 21h14"/></symbol></svg>
<header><h1><svg><use href="#c"/></svg>Dame · Online</h1><button id="onlineSound" aria-pressed="true">Sound off</button><a href="index.php">← Local game</a><span data-language></span></header>
<div class="presence" data-presence title="Online counts browser profiles. Active games have both players present.">
<span>Players online <b data-online>–</b></span><span>Active games <b data-active>–</b></span><span>Waiting players <b data-waiting>–</b></span>
</div>
<p id="connection" role="alert"></p>
<main id="match" hidden><section>
<div class="player"><i id="other"></i><span id="opponent"></span><small id="away"></small><em id="awayTurn" role="status"></em></div>
<div id="board"></div>
<div class="player"><i id="mine"></i><span id="you"></span><small id="home"></small></div>
</section><aside><article>
<h2 id="discipline"></h2><p hidden id="status" role="status"></p>
<button id="resign" hidden>Resign</button>
<button id="summary" hidden>Game summary</button>
</article><article id="calls" hidden>
<small hidden id="callNote" role="status"></small>
<div id="screens" hidden><video id="peerVideo" hidden autoplay playsinline></video><video id="selfVideo" autoplay muted playsinline></video></div>
<div class="row" id="callChoice">
<select id="callMode" aria-label="Choose chat"><option value="">Choose chat</option><option value="text">Text chat</option><option value="voice">Voice chat</option><option value="video">Video chat</option></select>
<button id="startCall" hidden>Call now</button></div>
<div class="row">
<button id="acceptCall" class="gold" hidden>Accept</button><button id="declineCall" hidden>Decline</button>
<button id="playCall" hidden>Play audio</button><button id="muteCall" hidden>Mute</button><button id="hangup" hidden>Hang up</button></div>
</article><article id="chatBox" hidden><div class="row"><h2>Game chat</h2><button type="button" id="readChat">Read aloud</button></div>
<small id="speechNotice" role="status"></small>
<div id="messages" role="log" aria-label="Messages"></div>
<form id="chatForm"><input id="message" aria-label="Message" placeholder="Message …"  autocomplete="off" required><button id="send">Send</button></form>
<small id="chatError" role="alert"></small>
<div id="smileys" role="group" aria-label="Smileys"></div></article>
<article>
<details class="moves" ontoggle="if(this.open) this.lastElementChild.scrollTop=this.lastElementChild.scrollHeight">
<summary><span>Move history</span></summary>
<div id="history"></div>
</details>
</article></aside></main>
<dialog id="confirmResign" aria-labelledby="question">
<h2 id="question">Resign this game?</h2>
<p id="consequence"></p>
<div class="row"><button id="keepPlaying" autofocus>Keep playing</button><button id="confirmLoss">Resign</button></div>
</dialog>
<dialog id="result"><h2 id="winner"></h2><p id="stats"></p><p id="rematchStatus" role="status"></p>
<button class="gold" id="rematch">Next game</button>
<div class="row"><button id="closeResult" autofocus>View board</button><button id="leave">End game</button></div></dialog>
<footer>Dame · Version <?= DAME_VERSION ?> · Online</footer>
<script type="text/javascript" src="js/announcement.js?v=<?= DAME_VERSION ?>"></script>
<script src="js/move-sounds.js?v=<?= DAME_VERSION ?>"></script>
<script src="online/presence.js?v=<?= DAME_VERSION ?>"></script>
<script src="online/calls.js?v=<?= DAME_VERSION ?>"></script>
<script src="online/game.js?v=<?= DAME_VERSION ?>"></script><script defer src="js/language.js?v=<?= DAME_VERSION ?>"></script></html>
