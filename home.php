<?php
// 30.12.2026 · Group live counts below the game offer.
/** Online Dame · Created 29.12.2026 · Home page and original board illustration. */
if(!defined('DAME_VERSION')){header('Location: index.php');exit;}
?>
<link rel="stylesheet" href="css/home.css?v=<?= DAME_VERSION ?>">
<body class="welcome">
<svg class="symbols" aria-hidden="true">
 <symbol id="person" viewBox="0 0 32 32"><circle cx="16" cy="10" r="6"/><path d="M5 28c0-13 22-13 22 0Z"/></symbol>
 <symbol id="robot" viewBox="0 0 32 32"><rect x="4" y="9" width="24" height="18" rx="6"/><path d="M16 9V4M2 16v5m28-5v5M11 16v3m10-3v3m-8 4h6"/><circle cx="16" cy="3" r="1"/></symbol>
 <symbol id="crown" viewBox="0 0 32 32"><path d="M5 22 2 7l8 6 6-10 6 10 8-6-3 15ZM7 27h18"/></symbol>
</svg>
<nav class="shell">
 <a class="brand" href="index.php"><svg aria-hidden="true"><use href="#crown"/></svg>Online Dame</a>
 <button class="ruleLink" onclick="document.getElementById('rules').showModal()">Rules</button>
 <a href="training.php">Bot training</a><a href="benchmark.php">Bot benchmark</a>
 <span data-language></span>
</nav>
<div class="intro">
 <div class="shell lead">
  <div class="copy" data-presence>
   <h1>Online <span>Dame</span></h1>
   <p>Play online, challenge a bot or watch two bots compete.</p>
   <div class="actions">
    <button id="makeOffer" aria-haspopup="dialog">Create online game offer</button>
   </div>
   <div class="presence" title="Online counts browser profiles. Active games have both players present.">
    <span>Players online <b data-online>–</b></span>
    <span>Active games <b data-active>–</b></span>
    <button id="waitingPlayers" aria-haspopup="dialog">Waiting players <b data-waiting>–</b></button>
   </div>
   <button id="resumeOnline" hidden>Resume online game</button>
   <small id="offerNotice" role="status"></small>
  </div>
  <svg class="art" viewBox="0 0 624 384" aria-hidden="true">
   <defs>
    <linearGradient id="frame" x2="1" y2="1"><stop stop-color="#f6c78a"/><stop offset=".32" stop-color="#703520"/><stop offset=".7" stop-color="#b2683c"/><stop offset="1" stop-color="#492216"/></linearGradient>
    <linearGradient id="edge"><stop stop-color="#472015"/><stop offset=".58" stop-color="#904729"/><stop offset=".6" stop-color="#38140c"/><stop offset="1" stop-color="#70371b"/></linearGradient>
    <pattern id="tiles" width="84" height="84" patternUnits="userSpaceOnUse"><rect width="84" height="84" fill="#edc58e"/><path d="M42 0h42v42H0v42h42Z" fill="#88462b"/></pattern>
    <filter id="grain"><feTurbulence baseFrequency=".025 .65" numOctaves="3" stitchTiles="stitch"/></filter>
    <?php foreach(['ruby'=>['#ff9180','#cd3636','#851821','#540e16','#ffa082'],'ivory'=>['#fffef3','#ffe8c7','#dbab79','#855339','#b7804b']] as $name=>$colors): ?>
    <radialGradient id="<?= $name ?>Face" cx=".28" cy=".2" r=".9"><?php foreach([0,.6,1] as $i=>$offset): ?><stop offset="<?= $offset ?>" stop-color="<?= $colors[$i] ?>"/><?php endforeach ?></radialGradient>
    <g id="<?= $name ?>">
     <ellipse cy="7" rx="20" ry="15" fill="#2c0909" opacity=".48"/>
     <ellipse cy="4" rx="19" ry="14" fill="<?= $colors[3] ?>"/>
     <ellipse cy="1" rx="19" ry="14" fill="<?= $colors[2] ?>"/>
     <ellipse cy="-3" rx="19" ry="14" fill="url(#<?= $name ?>Face)" stroke="<?= $colors[4] ?>" stroke-width="1"/>
     <ellipse cy="-3" rx="14" ry="10" fill="none" stroke="<?= $colors[4] ?>" stroke-width="1.5"/>
    </g>
    <?php endforeach ?>
   </defs>
   <g stroke="none">
   <?php for($z=18;$z>=0;$z-=2): ?>
   <rect transform="matrix(1 .26 -.63 .63 250 <?= 35+$z ?>)" x="-15" y="-15" width="366" height="366" rx="10" fill="url(#<?= $z?'edge':'frame' ?>)"/>
   <?php endfor ?>
   <g transform="matrix(1 .26 -.63 .63 250 35)">
    <rect x="-7" y="-7" width="350" height="350" rx="3" stroke="#ffd398" fill="#542816"/>
    <rect width="336" height="336" fill="url(#tiles)"/>
    <rect width="336" height="336" filter="url(#grain)" opacity=".17" style="mix-blend-mode:multiply"/>
   </g>
   <?php foreach([[1,0],[5,0],[0,1],[4,1],[6,1],[1,2],[5,2],[2,3],[7,4],[4,5],[0,5],[1,6],[3,6],[7,6],[2,7],[6,7]] as [$x,$y]):
    $king=($x===2&&$y===3)||($x===4&&$y===5);
    $color=$y<4?'ruby':'ivory'; ?>
    <g transform="translate(<?= 250+42*($x+.5-.63*($y+.5)) ?> <?= 35+42*(.26*($x+.5)+.63*($y+.5)) ?>)">
     <use href="#<?= $color ?>"/>
     <?php if($king): ?><use href="#<?= $color ?>" y="-8"/><use href="#crown" x="-10" y="-19" width="20" height="16" fill="none" stroke="<?= $y<4?'#ffe9a7':'#94512a' ?>" stroke-width="3"/><?php endif ?>
    </g>
   <?php endforeach ?>
   </g>
  </svg>
 </div>
</div>
<main class="shell choices">
 <div class="heading"><h2>Choose how to play</h2>
 <select id="variant" aria-label="Variant">
 <?php foreach(['de'=>'German checkers · 8×8','en'=>'English checkers · 8×8','int'=>'International draughts · 10×10'] as $code=>$label): ?>
 <option value="<?= $code ?>" <?= DAME_PUBLIC['variant']===$code?'selected':'' ?>><?= $label ?></option>
 <?php endforeach ?>
 </select></div>
 <div class="modes">
 <?php foreach([
 ['bots','robot','robot','Bot vs Bot','Watch two bots play. Set the difficulty and move speed.','Watch game'],
 ['human','person','robot','Human vs Bot','Play White against the bot at one of three difficulty levels.','Play against bot'],
 ['online','person','person','Human vs Human','Meet another player online with optional text, voice or video chat.','Offer a game']
 ] as [$key,$first,$second,$title,$desc,$action]): ?>
 <?= $key==='online'?'<button type="button" aria-haspopup="dialog" id="onlineMode"':'<a data-play="'.$key.'" href="?play='.$key.'"' ?> class="mode">
 <span class="duo" aria-hidden="true"><svg><use href="#<?= $first ?>"/></svg><svg><use href="#<?= $second ?>"/></svg></span>
 <span class="tag"><?= $key==='online'?'Online':'Local' ?></span>
 <strong><?= $title ?></strong><span class="description"><?= $desc ?></span><span class="go"><?= $action ?></span>
 <?= $key==='online'?'</button>':'</a>' ?>
 <?php endforeach ?>
 </div>
</main>
<footer class="shell">Online Dame · Version <?= DAME_VERSION ?> · Dr. R. Urban &amp; ChatGPT</footer>
<script defer src="js/home.js?v=<?= DAME_VERSION ?>"></script>
