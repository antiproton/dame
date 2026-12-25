<?php
/**
 * File: config.php
 * Created: 22.12.2026
 * Change: 1.6.6
 * UTF-8 without BOM. Times in seconds unless marked “Ms” (milliseconds).
 * Change: 22.12.2026 | 1.6.7 | German and English interface
 * Change: 24.12.2026 | 1.6.9 | Home page game offers
 * Change: 24.12.2026 | 1.6.10 | Game audio notifications
 * Change: 24.12.2026 | 1.6.11 | Opening announcement
 * Change: 24.12.2026 | 1.6.13 | Read incoming chat messages aloud
 * Change: 25.12.2026 | 1.6.14 | Offer button and data directory
 * Change: 25.12.2026 | 1.6.21 | Optional peer-to-peer calls
 */

// Default: protected project data directory. DAME_DATA_DIR overrides the path.
const DAME_STORAGE = __DIR__.'/data';
const DAME_IDLE = 3600;          // Game and chat
const DAME_SWEEP = 30;           // Cleanup interval
const DAME_ABANDONED = 300;      // Abandoned offers
const DAME_OFFLINE = 30;         // Presence and offers
const DAME_GAME_LIMIT = 1000;
const DAME_USER_LIMIT = 5000;
const DAME_CHAT_HISTORY = 50;
const DAME_CHAT_COOLDOWN = 1;    // Per-player delay

// Public values only
const DAME_PUBLIC = [
    'language' => 'de',          // Default interface: de or en
    'calls' => true,            // Experimental, online games only
    'callTimeout' => 60,        // Seconds per setup step
    'iceServers' => [],         // Public browser configuration, no permanent secrets
    'chatLength' => 240,
    'smileys' => ['🙂','😄','😂','😉','😍','😮','😅','😢','👍','👏','🤝','🏆'],
    'gameMs' => 1000,
    'offerRefreshMs' => 2000,
    'autoShowOffers' => true,
    'directJoin' => false,      // Join a single offer when clicking Waiting players
    'showWaitTime' => true,
    'offerOrder' => 'oldest',   // oldest or newest
    'backgroundMs' => 5000,
    'presenceMs' => 10000,
    'timeoutMs' => 10000,
    'retryMs' => 3000,
    'variant' => 'de',          // de, en, int
    'level' => 3,               // 1 easy, 3 medium, 5 hard
    'speed' => 950,             // 2000 slow, 950 normal, 270 fast
    'botDelayMs' => 720,
    'boardMax' => 800,          // at least 260
    'sound' => true,
    'chatSound' => true,
    'chatSpeech' => true,         // Default, independent of chat notifications
    'chatSpeechRate' => 1.0,     // 0.1 to 10
    'chatSpeechVolume' => 1.0,   // 0 to 1
    'startAnnouncement' => true,
    'maxGames' => 50000,        // Multiple of 40
    'trainingGames' => 200,     // Multiple of 40
    'benchmarkGames' => 100,    // Even number
    'seed' => 42,
];

function dameDirectory(): string {
    return getenv('DAME_DATA_DIR') ?: (DAME_STORAGE ?: __DIR__.'/data');
}
function dameSettings(): string {
    return json_encode(DAME_PUBLIC,JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_APOS|JSON_HEX_QUOT|JSON_THROW_ON_ERROR);
}
