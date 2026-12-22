<?php
/** Dame 1.6.0 · 22.12.2026 · Serverregeln / Server rules */
function legal(array $b, int $s, string $v, int $only=-1, &$depth=null): array {
    $intl=$v==='int';
    $n=$intl?10:8;
    $steps=$jumps=[];
    $depth=0;
    foreach($b as $a=>$piece){
        if($piece===3 || $piece*$s<=0 || ($only>=0 && $only!==$a)) continue;
        $king=abs($piece)===2;
        foreach(($king||$intl?[-1,1]:[-$s]) as $dy) foreach([-1,1] as $dx){
            $x=$a%$n; $y=intdiv($a,$n); $victim=-1;
            while(true){
                $x+=$dx; $y+=$dy;
                if($x<0||$x>=$n||$y<0||$y>=$n) break;
                $t=$y*$n+$x;
                if($b[$t]){
                    if($victim>=0||$b[$t]===3||$b[$t]*$s>0) break;
                    $victim=$t;
                }elseif($victim>=0){
                    $more=0;
                    if($intl){
                        $next=$b; $next[$a]=0; $next[$t]=$piece; $next[$victim]=3;
                        legal($next,$s,$v,$t,$more);
                    }
                    if($more+1>$depth){$depth=$more+1;$jumps=[];}
                    if($more+1===$depth) $jumps[]=[$a,$t,$victim];
                    if(!$intl||!$king) break;
                }else{
                    if($only<0&&($king||$dy===-$s)) $steps[]=[$a,$t,-1];
                    if(!$king||$v==='en') break;
                }
            }
        }
    }
    return $jumps?:$steps;
}
function finishTurn(&$g){
    $b=$g['b']; $s=$g['s']; $v=$g['v'];
    $g['legal']=legal($b,$s,$v,$g['only']);
    if($g['only']>=0)return;
    $key=implode(',',$b).':'.$s;
    $count=($g['seen'][$key]??0)+1;
    $g['seen'][$key]=$count;
    if(!$g['legal']) $g['end']=$s===1?'Rot gewinnt!':'Weiß gewinnt!';
    elseif(count(array_filter($b))===2 && in_array(2,$b,true)&&in_array(-2,$b,true)
        && $g['legal'][0][2]<0 && (legal($b,-$s,$v)[0][2]??0)<0)
        $g['end']='Remis – Dame gegen Dame';
    elseif($count>=3) $g['end']='Remis – dreifache Wiederholung';
    elseif($g['q']>=80) $g['end']='Remis – 80 Halbzüge';
}
function initialGame($v){
    $n=$v==='int'?10:8; $b=[];
    for($i=0;$i<$n*$n;$i++){
        $y=intdiv($i,$n);
        $b[]=($i%$n+$y)%2?($y<$n/2-1?-1:($y>$n/2?1:0)):0;
    }
    $g=['b'=>$b,'s'=>1,'v'=>$v,'only'=>-1,'q'=>0,'seen'=>[],'end'=>'','notes'=>[],'last'=>[],'rev'=>0];
    finishTurn($g);
    return $g;
}
function playStep(&$g,$m){
    [$a,$t,$k]=$m;
    $s=$g['s']; $v=$g['v']; $n=$v==='int'?10:8;
    $square=fn($i)=>chr(97+$i%$n).($n-intdiv($i,$n));
    if($g['only']<0)$g['notes'][]=$square($a);
    $g['notes'][count($g['notes'])-1].=($k<0?'–':'×').$square($t);
    $b=$g['b']; $b[$t]=$b[$a]; $b[$a]=0;
    if($k>=0)$b[$k]=$v==='int'?3:0;
    $crown=$b[$t]===$s&&intdiv($t,$n)===($s===1?0:$n-1);
    $more=$k>=0&&($v==='int'||!$crown)&&legal($b,$s,$v,$t);
    if(!$more){
        if($crown)$b[$t]*=2;
        foreach($b as $i=>$p)if($p===3)$b[$i]=0;
        $g['s']=-$s;
    }
    $g['only']=$more?$t:-1;
    $g['q']=$k>=0||$crown?0:$g['q']+1;
    if(!$g['q'])$g['seen']=[];
    $g['b']=$b; $g['last']=$m; $g['rev']++;
    finishTurn($g);
}
