'use strict'
const $=id=>document.getElementById(id)
const labels={A:'A · Referenz (1.500 Elo)',B:'B · Strategie',R:'R · Zufall'}
const release=document.documentElement.dataset.version
// Keep results under the previous draw rules separate.
const storageKey='dame.benchmark.1.4.4'
for(const id of ['first','second']){
 for(const [code,label] of Object.entries(labels))$(id).add(new Option(label,code))
}
$('first').value='B'
$('second').value='A'
let result=null,worker=null,active=false,pausing=false,startTime=0,base=0,lastSave=0
const fmt=(n,d=0)=>n.toLocaleString('de-DE',{minimumFractionDigits:d,maximumFractionDigits:d})
const elo=n=>Number.isFinite(n)?fmt(n):n<0?'−∞':'+∞'
function configure(){
 const hasB=[$('first').value,$('second').value].includes('B')
 $('depth').disabled=$('budget').disabled=!hasB
 $('tip').textContent=hasB&&+$('budget').value?'Mit Zeitlimit können Ergebnisse je nach Rechner abweichen.':'Gleicher Seed und gleiche Einstellungen ergeben dieselben Spielzüge ohne Zeitlimit.'
 if(!result)$('counter').textContent='0 / '+$('games').value+' Partien'
}
$('settings').oninput=configure
function config(){
 const bots=['first','second'].map(key=>{
  const id=$(key).value
  return {id,depth:id==='A'?3:id==='R'?0:+$('depth').value,ms:id==='B'?+$('budget').value:0}
 })
 return {variant:$('discipline').value,weights:parameters(),bots,seed:+$('seed').value,games:+$('games').value}
}
function persist(){
 try{
  localStorage.setItem(storageKey,JSON.stringify(result))
  $('saved').textContent='Zwischenstand im Browser gespeichert.'
 }catch{$('saved').textContent='Lokale Speicherung fehlgeschlagen. Bitte JSON speichern.'}
}
function render(){
 const n=result?.n||0,cfg=result?.cfg||config(),m=result?.metrics
 const estimate1=n?estimate(m[0].wins,result.draws,n):null
 $('one').textContent='1 · '+cfg.bots[0].id
 $('two').textContent='2 · '+cfg.bots[1].id
 $('counter').textContent=({de:'Deutsch',int:'International',en:'Englisch'})[cfg.variant]+' · '+fmt(n)+' / '+fmt(cfg.games)+' Partien'
 $('elapsed').textContent=fmt((result?.elapsed||0)/1000,1)+' s'
 $('bar').max=cfg.games
 $('bar').value=n
 $('export').disabled=!n
 $('rows').replaceChildren()
 function row(title,fn){
  const tr=$('rows').insertRow()
  tr.insertCell().textContent=title
  for(let i=0;i<2;i++)tr.insertCell().textContent=n?fn(m[i],i):'–'
 }
 row('Siege',x=>fmt(x.wins))
 row('Niederlagen',(x,i)=>fmt(m[1-i].wins))
 row('Remis',()=>fmt(result.draws))
 row('Punktequote',x=>fmt(100*(x.wins+result.draws/2)/n,1)+' %')
 row('Ø ms / Zug',x=>fmt(x.ms/x.turns,2))
 row('Ø Knoten / Zug',x=>fmt(x.nodes/x.turns))
 row('Zeitlimits erreicht',x=>fmt(x.timeouts))
 const r=$('rating')
 if(!n){r.textContent='Elo-Auswertung nach dem ersten Paar.';return}
 const [a,b]=cfg.bots.map(x=>x.id)
 const anchored=(a==='A')!==(b==='A')
 const invert=anchored&&a==='A'
 const offset=anchored?1500:0
 const {delta,lo,hi}=estimate1
 const value=offset+(invert?-delta:delta)
 const lower=offset+(invert?-hi:lo),upper=offset+(invert?-lo:hi)
 const title=anchored?'Interne Elo für '+(invert?b:a):'Elo-Differenz 1 gegenüber 2'
 r.textContent=title+' · '+(Number.isFinite(value)?elo(value):'noch kein endlicher Wert')+' · 95 %-Intervall ['+elo(lower)+' bis '+elo(upper)+']'
 result.rating={title,value:elo(value),lower:elo(lower),upper:elo(upper),method:'Hoeffding 95% / opening pairs'}
}
function controls(){
 $('settings').disabled=active
 $('start').disabled=active
 $('pause').disabled=!active||pausing
 $('stop').disabled=!active
 $('pause').textContent=worker?'Pause':'Fortsetzen'
}
function halt(status,canResume){
 if(worker){
  result.elapsed=base+performance.now()-startTime
  worker.terminate()
  worker=null
 }
 active=canResume
 pausing=false
 result.status=status
 $('status').textContent=status
 controls();render();persist()
}
function run(){
 active=true
 result.status='Läuft'
 base=result.elapsed
 startTime=performance.now()
 $('status').textContent='Läuft'
 // Run the tournament independently of the page UI.
 try{
  const source=workerSource(result.cfg.variant)
  const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}))
  worker=new Worker(url)
  URL.revokeObjectURL(url)
 }catch{halt('Worker nicht verfügbar',false);return}
 controls()
 const next=()=>worker.postMessage({cfg:result.cfg,index:result.n/2})
 worker.onerror=()=>halt('Berechnung fehlgeschlagen',false)
 worker.onmessage=({data})=>{
  for(const winner of data.results){
   if(winner===2)result.draws++
   else result.metrics[winner].wins++
  }
  data.metrics.forEach((v,i)=>{for(const key of Object.keys(v))result.metrics[i][key]+=v[key]})
  result.n+=2
  result.outcomes+=data.results.join('')
  result.elapsed=base+performance.now()-startTime
  if(result.n===result.cfg.games)return halt('Beendet',false)
  if(pausing)return halt('Pausiert',true)
  if(result.n===2||result.elapsed-(result.displayTime||0)>200){
   result.displayTime=result.elapsed
   render()
  }
  if(result.n===2||performance.now()-lastSave>2000){persist();lastSave=performance.now()}
  next()
 }
 next()
}
$('setup').onsubmit=e=>{
 e.preventDefault()
 if(active)return
 result={version:release,cfg:config(),n:0,draws:0,elapsed:0,outcomes:'',legend:'0 = Bot 1, 1 = Bot 2, 2 = Remis. Paarweise, zuerst Bot 1 weiß.',metrics:[0,1].map(()=>({wins:0,ms:0,nodes:0,timeouts:0,turns:0}))}
 render();run();persist()
}
$('pause').onclick=()=>{
 if(!worker)return run()
 pausing=true
 $('status').textContent='Pause nach diesem Paar'
 controls()
}
$('stop').onclick=()=>halt('Gestoppt',false)
$('export').onclick=()=>{
 render()
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(result,null,2)],{type:'application/json'}))
 a.download='dame-'+result.cfg.variant+'-'+result.cfg.seed+'-'+result.n+'.json'
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
window.addEventListener('pagehide',()=>{if(worker)halt('Pausiert',true)})
try{
 const old=JSON.parse(localStorage.getItem(storageKey))
 if(['1.4.4','1.4.5','1.5.0','1.6.0','1.6.1','1.6.2','1.6.3','1.6.4',release].includes(old?.version)&&old.cfg.bots.length===2&&old.n===old.outcomes.length&&old.n<=old.cfg.games){
  const c=old.cfg,b=c.bots.find(x=>x.id==='B')
  $('discipline').value=c.variant
  $('first').value=c.bots[0].id
  $('second').value=c.bots[1].id
  $('games').value=c.games
  $('seed').value=c.seed
  if(b){$('depth').value=b.depth;$('budget').value=b.ms}
  result=old
  active=['Läuft','Pausiert'].includes(old.status)&&old.n<c.games
  $('status').textContent=active?'Pausiert':old.status
 }
}catch{}
configure();controls();render()
