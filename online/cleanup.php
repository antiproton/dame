<?php
/** 22.12.2026 · 1.6.4 · Inaktive Partien und Chat löschen / Remove idle games and chat */
require_once dirname(__DIR__).'/config.php';
function purgeGames(string $dir, int $cutoff): int {
    $count=0;
    foreach(glob("$dir/*.json") as $entry){
        if(!preg_match('/^[a-f0-9]{32}\.json$/D',basename($entry)))continue;
        $open=substr($entry,0,-5).'.open';
        if(filemtime($entry)<=$cutoff||(is_file($open)&&filemtime($open)<time()-DAME_ABANDONED)){
            if(!unlink($entry))throw new RuntimeException('Cleanup failed');
            if(is_file($open))unlink($open);
        }else $count++;
    }
    touch("$dir/last-cleanup");
    return $count;
}
// Optional cron entry point. Never run the CLI branch on a web request.
if(PHP_SAPI==='cli' && realpath($_SERVER['SCRIPT_FILENAME'])===__FILE__){
    $dir=dameDirectory();
    if(is_link($dir)||!is_file("$dir/games.lock"))exit(1);
    $lock=fopen("$dir/games.lock",'r+');
    if(!$lock||!flock($lock,LOCK_EX))exit(1);
    purgeGames($dir,time()-DAME_IDLE);
}
