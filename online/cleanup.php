<?php
/** 22.12.2026 · 1.6.4 · Remove idle games and chat */
require_once __DIR__.'/storage.php';
function purgeGames(string $dir, int $cutoff): int {
    $count=0;
    $suffix=dataSuffix($dir);
    foreach(glob("$dir/*$suffix") as $entry){
        if(!preg_match('/^[a-f0-9]{32}$/D',basename($entry,$suffix)))continue;
        $open=substr($entry,0,-strlen($suffix)).'.open';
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
