<?php
/** Dame 1.6.4 · 22.12.2026 · Online games */
require_once __DIR__.'/rules.php';
require_once __DIR__.'/cleanup.php';
ini_set('display_errors','0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
function reply($data,$status=200){
    http_response_code($status);
    echo json_encode($data,JSON_UNESCAPED_UNICODE);
    exit;
}
function fail($msg,$status=400){reply(['error'=>$msg],$status);}
if($_SERVER['REQUEST_METHOD']!=='POST'||($_SERVER['HTTP_X_DAME']??'')!=='1')fail('POST required.',405);
$p=json_decode(file_get_contents('php://input',false,null,0,max(65536,1024+12*DAME_PUBLIC['chatLength'])),true);
$action=$p['action']??'';
$token=$p['token']??'';
if(!is_string($token)||!preg_match('/^[a-f0-9]{64}$/D',$token))fail('Missing player key.');
$hash=hash('sha256',$token);
$create=$action==='create';
$id=in_array($action,['list','presence'],true)?str_repeat('0',32):($create?bin2hex(random_bytes(16)):($p['id']??''));
if(!is_string($id)||!preg_match('/^[a-f0-9]{32}$/D',$id))fail('Invalid link.');
umask(0077);
$dir=dameDirectory();
$error='Game storage unavailable.';
if(is_link($dir)||(!is_dir($dir)&&!@mkdir($dir,0700)&&!is_dir($dir)))fail($error,503);
$dir=realpath($dir);
$root=realpath($_SERVER['DOCUMENT_ROOT']);
if(!$dir||!is_writable($dir))fail($error,503);
if(projectData($dir)){
    if(!is_file("$dir/.htaccess")||!preg_match('/^Require all denied$/mi',str_replace("\r",'',file_get_contents("$dir/.htaccess"))))fail($error,503);
}else{
    if($root&&str_starts_with($dir.DIRECTORY_SEPARATOR,$root.DIRECTORY_SEPARATOR))fail($error,503);
    if(PHP_OS_FAMILY!=='Windows'&&((fileperms($dir)&0077)||(function_exists('posix_geteuid')&&fileowner($dir)!==posix_geteuid())))fail($error,503);
}
$suffix=dataSuffix($dir);
$file="$dir/$id$suffix";
$lock=fopen("$dir/games.lock",'c');
if(!$lock||!flock($lock,LOCK_EX))fail($error,503);
if(!migrateGames($dir))fail($error,503);
$cutoff=time()-DAME_IDLE;
$stamp="$dir/last-cleanup";
if($create||!is_file($stamp)||filemtime($stamp)<=time()-DAME_SWEEP){
    $count=purgeGames($dir,$cutoff);
}
if(!in_array($action,['presence','list','create'],true)&&is_file($file)&&filemtime($file)<=$cutoff){
    if(is_file("$dir/$id.open"))unlink("$dir/$id.open");
    unlink($file);
    fail('Game deleted due to inactivity.',404);
}
// A public seat expires when its host stops polling. Private legacy games stay private.
$live=time()-DAME_OFFLINE;
$marker="$dir/$id.open";
if($action==='presence'){
    // Store only pseudonymous browser hashes and validated seats until timeout.
    $path="$dir/presence$suffix";
    $liveData=is_file($path)?readData($path):[];
    $now=time();
    $users=$liveData['users']??[];
    $rooms=$liveData['rooms']??[];
    foreach($users as $user=>$at)if($at<=$live)unset($users[$user]);
    if(!isset($users[$hash])&&count($users)>=DAME_USER_LIMIT)fail('Presence service at capacity.',503);
    $users[$hash]=$now;
    $player=$p['player']??null;
    $key=$p['id']??null;
    if(is_string($key)&&preg_match('/^[a-f0-9]{32}$/D',$key)&&is_string($player)){
        $gameFile="$dir/$key$suffix";
        if(is_file($gameFile)){
            $room=readData($gameFile);
            foreach(['white','red'] as $side){
                if(isset($room[$side])&&hash_equals($room[$side],hash('sha256',$player))){
                    $rooms[$key][$side]=[$hash,$now];
                }
            }
        }
    }
    $waiting=[]; $active=0;
    foreach($rooms as $key=>$seats){
        foreach($seats as $side=>[$user,$at]){
            if($at<=$live)unset($seats[$side]);
        }
        $gameFile="$dir/$key$suffix";
        if(!$seats||!is_file($gameFile)||filemtime($gameFile)<=$cutoff){
            unset($rooms[$key]);
            continue;
        }
        $room=readData($gameFile);
        if(!$room||$room['end']){
            unset($rooms[$key]);
            continue;
        }
        $rooms[$key]=$seats;
        if($room['red']){
            if(isset($seats['white'],$seats['red']))$active++;
        }elseif(isset($seats['white'])&&!empty($room['public'])&&is_file("$dir/$key.open")&&filemtime("$dir/$key.open")>=$live){
            $waiting[$seats['white'][0]]=true;
        }
    }
    if(!storeData($path,compact('users','rooms')))fail($error,503);
    reply(['online'=>count($users),'active'=>$active,'waiting'=>count($waiting)]);
}
// 30.12.2026 · Match public offers inside the existing exclusive game lock.
$matchRequest=$create&&($p['public']??false)===true;
$profile=$p['profile']??null;
$profileHash=is_string($profile)&&preg_match('/^[a-f0-9]{64}$/D',$profile)?hash('sha256',$profile):null;
if($action==='list'||$matchRequest){
    $offers=[];
    $oldest=null;
    foreach(glob("$dir/*.open") as $entry){
        $key=basename($entry,'.open');
        if(!preg_match('/^[a-f0-9]{32}$/D',$key)||filemtime($entry)<$live)continue;
        $path="$dir/$key$suffix";
        if(!is_file($path)||filemtime($path)<=$cutoff)continue;
        $offer=readData($path);
        if(empty($offer['public'])||$offer['red']||$offer['end'])continue;
        if(!$matchRequest){
            $offers[]=['id'=>$key,'v'=>$offer['v'],'age'=>max(0,time()-filemtime($path))];
            continue;
        }
        if($profileHash!==null&&($offer['hostProfile']??null)===$profileHash)
            fail('Withdraw your offer before joining another game.',409);
        if($offer['v']!==($p['v']??null)||hash_equals($offer['white'],$hash))continue;
        $created=$offer['offeredAt']??filemtime($path);
        if($oldest===null||$created<$oldest){
            $oldest=$created;
            $id=$key;
            $file=$path;
            $marker=$entry;
        }
    }
    if($oldest!==null){
        $create=false;
        $action='join';
    }
}
if($action==='list'){
    // Check the saved seat under the game lock without refreshing the idle timer.
    $last=$p['id']??null;
    $resume=false;
    if(is_string($last)&&preg_match('/^[a-f0-9]{32}$/D',$last)){
        $path="$dir/$last$suffix";
        if(is_file($path)&&filemtime($path)>$cutoff){
            $saved=readData($path);
            if(!$saved)fail($error,503);
            $resume=!empty($saved['red'])&&!$saved['end']&&
                (hash_equals($saved['white'],$hash)||hash_equals($saved['red'],$hash));
        }
    }
    reply(['offers'=>$offers,'resume'=>$resume]);
}
if($create){
    $v=$p['v']??'';
    if(!in_array($v,['de','en','int'],true))fail('Unknown variant.');
    if($count>=DAME_GAME_LIMIT||file_exists($file))fail('No games available right now.',503);
    $g=initialGame($v);
    $g['public']=($p['public']??false)===true;
    if($matchRequest){
        $g['hostProfile']=$profileHash;
        $g['offeredAt']=microtime(true);
    }
    $g['white']=$hash; $g['red']=null;
}else{
    if(!is_file($file)||filemtime($file)<=$cutoff)fail('Game not found or expired.',404);
    $g=readData($file);
    if(!is_array($g))fail($error,503);
}
$me=hash_equals($g['white'],$hash)?1:($g['red']&&hash_equals($g['red'],$hash)?-1:0);
$write=$create;
$public=!empty($g['public']);
if($action==='cancel'){
    if($me!==1||$g['red'])fail('The game has already started.',409);
    if(is_file($marker))unlink($marker);
    unlink($file);
    reply(['cancelled'=>true]);
}
if($public&&!$g['red']){
    if($me===1&&($create||$action==='state')){
        if(!is_file($marker)||filemtime($marker)<time()-5){
            if(!touch($marker))fail($error,503);
        }
    }elseif(!$me&&(!is_file($marker)||filemtime($marker)<$live)){
        fail('Offer expired.',404);
    }
}
if(!$me){
    if($g['red'])fail('Both seats are taken. Reopen this game in your original browser.',403);
    if($action==='state')reply(['invite'=>true,'v'=>$g['v']]);
    if($action!=='join')fail('Join the game first.',403);
    unset($g['hostProfile'],$g['offeredAt']);
    $g['red']=$hash; $me=-1; $g['rev']++; $write=true;
}
// A new round needs two distinct seats. Never reset the revision counter.
if($action==='rematch'||$action==='leave'){
    if(!$g['end']||($p['round']??null)!==($g['round']??0))fail('The game state has changed.',409);
    if($action==='leave'){
        $g['left']=$me;
        unset($g['offer']);
    }elseif(isset($g['left'])){
        fail('Your opponent left the table.',409);
    }elseif(($g['offer']??0)===-$me){
        $previousRevision=$g['rev'];
        $g=initialGame($g['v'])+['white'=>$g['white'],'red'=>$g['red'],'round'=>($g['round']??0)+1];
        $g['rev']=$previousRevision;
    }else{
        $g['offer']=$me;
    }
    $g['rev']++;
    $write=true;
}
// 1.6.2 · Either seated player may resign, even during the opponent's turn.
if($action==='resign'){
    if(($p['round']??0)!==($g['round']??0))fail('The game state has changed.',409);
    if(!$g['red']||$g['end'])fail('No game in progress.',409);
    $g['resigned']=$me;
    $g['end']=$me===1?'Red wins!':'White wins!';
    $g['legal']=[];
    $g['rev']++;
    $write=true;
}
if($action==='move'){
    if(!$g['red']||$g['end']||$me!==$g['s']||($p['rev']??null)!==$g['rev'])fail('The game state has changed.',409);
    $move=$p['move']??null;
    if(!in_array($move,$g['legal'],true))fail('Illegal move.',422);
    playStep($g,$move);
    $write=true;
}
// 25.12.2026 · Notify the other seat without creating a message or extending game life.
if($action==='openChat'){
    if(!$g['red']||$g['end']||($p['round']??null)!==($g['round']??0))fail('No game in progress.',409);
    $g['chatOpen'][$me]=($g['chatOpen'][$me]??0)+1;
    if(!storeData($file,$g,filemtime($file)))fail($error,503);
    reply(['ok'=>true]);
}
if($action==='chat'){
    if(($p['round']??0)!==($g['round']??0))fail('The game state has changed.',409);
    if(!$g['red']||$g['end'])fail('Chat is only available during the game.',409);
    $text=$p['text']??null;
    $limit=DAME_PUBLIC['chatLength'];
    if(!is_string($text)||!preg_match('/^.{1,'.$limit.'}$/usD',$text))fail("Enter 1 to $limit characters.",422);
    $text=trim(preg_replace('/[\p{Z}\p{C}\s]+/u',' ',$text));
    if($text==='')fail('Enter a message.',422);
    $now=microtime(true);
    foreach(array_reverse($g['chat']??[]) as $item){
        if($item['side']!==$me)continue;
        if($now-$item['at']<DAME_CHAT_COOLDOWN)fail('Please wait a moment.',429);
        break;
    }
    $g['chatOpen'][$me]=($g['chatOpen'][$me]??0)+1;
    $g['chatRev']=($g['chatRev']??0)+1;
    $g['chat'][]=['side'=>$me,'text'=>$text,'at'=>$now];
    $g['chat']=array_slice($g['chat'],-DAME_CHAT_HISTORY);
    $write=true;
}
// 25.12.2026 · Call signaling uses the same seat checks and lock as game moves.
if($action==='call'){
    if(!DAME_PUBLIC['calls']||!$g['red']||$g['end']||($p['round']??null)!==($g['round']??0))
        fail('Call unavailable.',409);
    $op=$p['op']??'';
    $c=$g['call']??null;
    $stage=$c['stage']??'';
    $owner=($c['from']??0)===$me;
    if($op==='invite'){
        $mode=$p['mode']??'';
        if(!in_array($mode,['video','voice'],true))fail('Invalid mode.');
        if($c&&($p['key']??'')!==$c['key']&&$c['until']>time())fail('Busy.',409);
        $c=['key'=>bin2hex(random_bytes(16)),'from'=>$me,'mode'=>$mode];
    }elseif(!$c||($p['key']??null)!==$c['key']){
        fail('Call expired.',409);
    }elseif($op==='stop'){
        $c=null;
    }elseif($c['until']<=time()||!match($op){
        'accept'=>!$owner&&$stage==='invite',
        'offer'=>$owner&&$stage==='accept',
        'answer'=>!$owner&&$stage==='offer',
        'live'=>$owner&&$stage==='answer',
        default=>false
    })fail('Invalid call state.',409);
    if($c){
        unset($c['sdp']);
        if($op==='offer'||$op==='answer'){
            $sdp=$p['sdp']??null;
            if(!is_string($sdp)||strlen($sdp)>48000||!str_starts_with($sdp,'v=0'))fail('Invalid description.');
            $c['sdp']=$sdp;
        }
        $c['stage']=$op;
        $c['until']=time()+($op==='live'?DAME_IDLE:DAME_PUBLIC['callTimeout']);
    }
    $g['call']=$c;
    $g['callRev']=($g['callRev']??0)+1;
    if(!storeData($file,$g,filemtime($file)))fail($error,503);
    reply(['call'=>$c,'callRev'=>$g['callRev']]);
}
if($g['end'])unset($g['call'],$g['callRev']);
if($write&&!storeData($file,$g,$action==='chat'?filemtime($file):null))fail($error,503);
if($write&&$g['red']&&is_file($marker))unlink($marker);
if($action==='chat'||($action==='state'&&($p['rev']??null)===$g['rev'])){
    $response=['same'=>true];
    if(isset($g['chatOpen']))$response['chatOpen']=$g['chatOpen'];
    if(($p['callRev']??0)!==($g['callRev']??0)){
        $response['call']=$g['call']??null;
        $response['callRev']=$g['callRev']??0;
    }
    if(($p['chatRev']??0)!==($g['chatRev']??0)){
        $response['chat']=$g['chat']??[];
        $response['chatRev']=$g['chatRev']??0;
    }
    reply($response);
}
$g['ready']=!!$g['red'];
unset($g['white'],$g['red'],$g['seen'],$g['hostProfile'],$g['offeredAt']);
reply($g+['id'=>$id,'me'=>$me]);
