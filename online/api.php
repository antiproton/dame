<?php
/** Dame 1.6.0 · 22.12.2026 · Online-Partien / Online games */
require_once __DIR__.'/rules.php';
ini_set('display_errors','0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
function reply($data,$status=200){
    http_response_code($status);
    echo json_encode($data,JSON_UNESCAPED_UNICODE);
    exit;
}
function fail($msg,$status=400){reply(['error'=>$msg],$status);}
if($_SERVER['REQUEST_METHOD']!=='POST'||($_SERVER['HTTP_X_DAME']??'')!=='1')fail('POST erforderlich.',405);
$p=json_decode(file_get_contents('php://input',false,null,0,2049),true);
$action=$p['action']??'';
$token=$p['token']??'';
if(!is_string($token)||!preg_match('/^[a-f0-9]{64}$/D',$token))fail('Spielerschlüssel fehlt.');
$hash=hash('sha256',$token);
$create=$action==='create';
$id=$create?bin2hex(random_bytes(16)):($p['id']??'');
if(!is_string($id)||!preg_match('/^[a-f0-9]{32}$/D',$id))fail('Ungültiger Link.');
umask(0077);
$dir=getenv('DAME_DATA_DIR')?:sys_get_temp_dir().'/dame-'.substr(hash('sha256',__DIR__),0,20);
$error='Partiespeicher nicht verfügbar.';
if(is_link($dir)||(!is_dir($dir)&&!@mkdir($dir,0700)&&!is_dir($dir)))fail($error,503);
$dir=realpath($dir);
$root=realpath($_SERVER['DOCUMENT_ROOT']);
if(!$dir||!is_writable($dir)||($root&&str_starts_with($dir.DIRECTORY_SEPARATOR,$root.DIRECTORY_SEPARATOR)))fail($error,503);
if(PHP_OS_FAMILY!=='Windows'&&((fileperms($dir)&0077)||(function_exists('posix_geteuid')&&fileowner($dir)!==posix_geteuid())))fail($error,503);
$file="$dir/$id.json";
$lock=fopen("$dir/games.lock",'c');
if(!$lock||!flock($lock,$action==='state'?LOCK_SH:LOCK_EX))fail($error,503);
$cutoff=time()-7*86400;
if($create){
    $v=$p['v']??'';
    if(!in_array($v,['de','en','int'],true))fail('Unbekannte Variante.');
    $count=0;
    foreach(glob("$dir/*.json") as $entry){
        if(!preg_match('~/[a-f0-9]{32}\.json$~D',str_replace(chr(92),'/',$entry)))continue;
        if(filemtime($entry)<$cutoff)unlink($entry);else $count++;
    }
    if($count>=1000||file_exists($file))fail('Derzeit keine freien Partien.',503);
    $g=initialGame($v);
    $g['white']=$hash; $g['red']=null;
}else{
    if(!is_file($file)||filemtime($file)<$cutoff)fail('Partie nicht gefunden oder abgelaufen.',404);
    $g=json_decode(file_get_contents($file),true);
    if(!is_array($g))fail($error,503);
}
$me=hash_equals($g['white'],$hash)?1:($g['red']&&hash_equals($g['red'],$hash)?-1:0);
$write=$create;
if(!$me){
    if($g['red'])fail('Beide Plätze sind belegt. Öffne die Partie im ursprünglichen Browser.',403);
    if($action==='state')reply(['invite'=>true,'v'=>$g['v']]);
    if($action!=='join')fail('Zuerst beitreten.',403);
    $g['red']=$hash; $me=-1; $g['rev']++; $write=true;
}
if($action==='move'){
    if(!$g['red']||$g['end']||$me!==$g['s']||($p['rev']??null)!==$g['rev'])fail('Spielstand hat sich geändert.',409);
    $move=$p['move']??null;
    if(!in_array($move,$g['legal'],true))fail('Ungültiger Zug.',422);
    playStep($g,$move);
    $write=true;
}
if($write){
    $json=json_encode($g,JSON_THROW_ON_ERROR);
    $tmp=$file.'.tmp';
    if(file_put_contents($tmp,$json)!==strlen($json)||!rename($tmp,$file))fail($error,503);
}
if($action==='state'&&($p['rev']??null)===$g['rev'])reply(['same'=>true]);
$g['ready']=!!$g['red'];
unset($g['white'],$g['red'],$g['seen']);
reply($g+['id'=>$id,'me'=>$me]);
