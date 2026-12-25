<?php
/** 25.12.2026 · 1.6.14 · Private runtime storage and one-time upgrade. */
require_once dirname(__DIR__).'/config.php';

// Also deny direct requests on PHP servers that do not process .htaccess.
// Never interpret chat text as PHP, even if a player submits PHP tags.
const DAME_GUARD = '<?php http_response_code(403); exit; __halt_compiler();';

function projectData(string $dir): bool {
    return realpath($dir)===realpath(dirname(__DIR__).'/data') && is_dir($dir);
}
function dataSuffix(string $dir): string {
    return projectData($dir)?'.json.php':'.json';
}
function readData(string $path): ?array {
    $raw=file_get_contents($path);
    if(str_ends_with($path,'.php')){
        if(!str_starts_with($raw,DAME_GUARD))return null;
        $raw=substr($raw,strlen(DAME_GUARD));
    }
    return json_decode($raw,true);
}
function storeData(string $path,array $data,?int $mtime=null): bool {
    $guarded=str_ends_with($path,'.php');
    $tmp=$path.($guarded?'.tmp.php':'.tmp');
    $body=($guarded?DAME_GUARD:'').json_encode($data,JSON_THROW_ON_ERROR);
    if(file_put_contents($tmp,$body)!==strlen($body)
        ||($mtime!==null&&!touch($tmp,$mtime))||!rename($tmp,$path)){
        if(is_file($tmp))unlink($tmp);
        return false;
    }
    return true;
}
function migrateGames(string $dir): bool {
    if(!projectData($dir)||is_file("$dir/.imported"))return true;
    $old=sys_get_temp_dir().'/dame-'.substr(hash('sha256',__DIR__),0,20);
    if(!is_file("$old/games.lock"))return touch("$dir/.imported");
    if(is_link($old)||is_link("$old/games.lock"))return false;
    if(PHP_OS_FAMILY!=='Windows'&&((fileperms($old)&0077)||(function_exists('posix_geteuid')&&fileowner($old)!==posix_geteuid())))return false;
    $lock=fopen("$old/games.lock",'r+');
    if(!$lock||!flock($lock,LOCK_EX))return false;
    foreach(glob("$old/*.json") as $path){
        $id=basename($path,'.json');
        if(!preg_match('/^[a-f0-9]{32}$/D',$id)||is_link($path)||filemtime($path)<=time()-DAME_IDLE)continue;
        $target="$dir/$id.json.php";
        $game=readData($path);
        if(!isset($game['white'],$game['b'],$game['rev']))continue;
        if(!file_exists($target)&&!storeData($target,$game,filemtime($path)))return false;
        if(is_file("$old/$id.open")&&!file_exists("$dir/$id.open")&&!touch("$dir/$id.open",filemtime("$old/$id.open")))return false;
    }
    return touch("$dir/.imported");
}
