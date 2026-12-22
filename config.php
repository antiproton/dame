<?php
/**
 * Datei / File: config.php
 * Erstellt / Created: 22.12.2026
 * Änderung / Change: 1.6.5 | Zentrale Einstellungen / Shared settings
 * UTF-8 ohne BOM. Zeiten in Sekunden, außer bei „Ms“ (Millisekunden).
 * UTF-8 without BOM. Times in seconds unless marked “Ms” (milliseconds).
 */

// Nur Server / Server only. Leer = privater Temp-Ordner. DAME_DATA_DIR hat Vorrang.
// Empty = private temp folder. DAME_DATA_DIR overrides the path.
const DAME_STORAGE = '';
const DAME_IDLE = 3600;          // Partie und Chat / Game and chat
const DAME_SWEEP = 30;           // Bereinigungsintervall / Cleanup interval
const DAME_ABANDONED = 300;      // Verlassene Angebote / Abandoned offers
const DAME_OFFLINE = 30;         // Anwesenheit und Lobby / Presence and lobby
const DAME_GAME_LIMIT = 1000;
const DAME_USER_LIMIT = 5000;
const DAME_CHAT_HISTORY = 50;
const DAME_CHAT_COOLDOWN = 1;    // Pause je Spieler / Per-player delay

// Nur öffentliche Werte / Public values only
const DAME_PUBLIC = [
    'chatLength' => 240,
    'smileys' => ['🙂','😄','😂','😉','😍','😮','😅','😢','👍','👏','🤝','🏆'],
    'gameMs' => 1000,
    'lobbyMs' => 2000,
    'backgroundMs' => 5000,
    'presenceMs' => 10000,
    'timeoutMs' => 10000,
    'retryMs' => 3000,
    'variant' => 'de',          // de, en, int
    'level' => 3,               // 1 leicht / easy, 3 mittel / medium, 5 schwer / hard
    'speed' => 950,             // 2000 langsam / slow, 950 normal, 270 schnell / fast
    'botDelayMs' => 720,
    'boardMax' => 800,          // Pixel, mindestens / at least 260
    'sound' => true,
    'maxGames' => 50000,        // Vielfaches von 40 / Multiple of 40
    'trainingGames' => 200,     // Vielfaches von 40 / Multiple of 40
    'benchmarkGames' => 100,    // Gerade Zahl / Even number
    'seed' => 42,
];

function dameDirectory(): string {
    return getenv('DAME_DATA_DIR') ?: (DAME_STORAGE ?: sys_get_temp_dir().'/dame-'.substr(hash('sha256',realpath(__DIR__.'/online')),0,20));
}
function dameSettings(): string {
    return json_encode(DAME_PUBLIC,JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_APOS|JSON_HEX_QUOT|JSON_THROW_ON_ERROR);
}
