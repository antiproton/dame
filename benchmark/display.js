'use strict'
const $=id=>document.getElementById(id)
const labels={A:'A · Reference (1.500 Elo)',B:'B · Strategy',R:'R · Random'}
const release=document.documentElement.dataset.version
// Keep results under the previous draw rules separate.
const storageKey='dame.benchmark.1.4.4'
for(const id of ['first','second']){
 for(const [code,label] of Object.entries(labels))$(id).add(new Option(label,code))
}
$('first').value='B'
$('second').value='A'
let result=null,worker=null,active=false,pausing=false,startTime=0,base=0,lastSave=0
const fmt=(n,d=0)=>n.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d})
const elo=n=>Number.isFinite(n)?fmt(n):n<0?'−∞':'+∞'
function configure(){
 const hasB=[$('first').value,$('second').value].includes('B')
 $('depth').disabled=$('budget').disabled=!hasB
 $('tip').textContent=hasB&&+$('budget').value?'Timed results may vary by device.':'Without a time limit, the same seed and settings reproduce the same moves.'
 if(!result)$('counter').textContent='0 / '+$('games').value+' Games'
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
  $('saved').textContent='Progress saved in this browser.'
 }catch{$('saved').textContent='Local storage failed. Save the JSON file.'}
}
function render(){
 const n=result?.n||0,cfg=result?.cfg||config(),m=result?.metrics
 const estimate1=n?estimate(m[0].wins,result.draws,n):null
 $('one').textContent='1 · '+cfg.bots[0].id
 $('two').textContent='2 · '+cfg.bots[1].id
 $('counter').textContent=({de:'German',int:'International',en:'English'})[cfg.variant]+' · '+fmt(n)+' / '+fmt(cfg.games)+' Games'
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
 row('Wins',x=>fmt(x.wins))
 row('Losses',(x,i)=>fmt(m[1-i].wins))
 row('Draw',()=>fmt(result.draws))
 row('Score',x=>fmt(100*(x.wins+result.draws/2)/n,1)+' %')
 row('Avg. ms / turn',x=>fmt(x.ms/x.turns,2))
 row('Avg. nodes / turn',x=>fmt(x.nodes/x.turns))
 row('Timeouts',x=>fmt(x.timeouts))
 const r=$('rating')
 if(!n){r.textContent='Elo estimates appear after the first pair.';return}
 const [a,b]=cfg.bots.map(x=>x.id)
 const anchored=(a==='A')!==(b==='A')
 const invert=anchored&&a==='A'
 const offset=anchored?1500:0
 const {delta,lo,hi}=estimate1
 const value=offset+(invert?-delta:delta)
 const lower=offset+(invert?-hi:lo),upper=offset+(invert?-lo:hi)
 const title=anchored?'Internal Elo for '+(invert?b:a):'Elo difference (1 vs. 2)'
 r.textContent=title+' · '+(Number.isFinite(value)?elo(value):'no finite estimate yet')+' · 95% interval ['+elo(lower)+' to '+elo(upper)+']'
 result.rating={title,value:elo(value),lower:elo(lower),upper:elo(upper),method:'Hoeffding 95% / opening pairs'}
}
function controls(){
 $('settings').disabled=active
 $('start').disabled=active
 $('pause').disabled=!active||pausing
 $('stop').disabled=!active
 $('pause').textContent=worker?'Pause':'Resume'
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
 result.status='Running'
 base=result.elapsed
 startTime=performance.now()
 $('status').textContent='Running'
 // Run the tournament independently of the page UI.
 try{
  const source=workerSource(result.cfg.variant)
  const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}))
  worker=new Worker(url)
  URL.revokeObjectURL(url)
 }catch{halt('Worker unavailable',false);return}
 controls()
 const next=()=>worker.postMessage({cfg:result.cfg,index:result.n/2})
 worker.onerror=()=>halt('Calculation failed',false)
 worker.onmessage=({data})=>{
  for(const winner of data.results){
   if(winner===2)result.draws++
   else result.metrics[winner].wins++
  }
  data.metrics.forEach((v,i)=>{for(const key of Object.keys(v))result.metrics[i][key]+=v[key]})
  result.n+=2
  result.outcomes+=data.results.join('')
  result.elapsed=base+performance.now()-startTime
  if(result.n===result.cfg.games)return halt('Finished',false)
  if(pausing)return halt('Paused',true)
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
 result={version:release,cfg:config(),n:0,draws:0,elapsed:0,outcomes:'',legend:'0 = Bot 1, 1 = Bot 2, 2 = Draw. Paired games, Bot 1 plays white first.',metrics:[0,1].map(()=>({wins:0,ms:0,nodes:0,timeouts:0,turns:0}))}
 render();run();persist()
}
$('pause').onclick=()=>{
 if(!worker)return run()
 pausing=true
 $('status').textContent='Pausing after this pair'
 controls()
}
$('stop').onclick=()=>halt('Stopped',false)
$('export').onclick=()=>{
 render()
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(result,null,2)],{type:'application/json'}))
 a.download='dame-'+result.cfg.variant+'-'+result.cfg.seed+'-'+result.n+'.json'
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
window.addEventListener('pagehide',()=>{if(worker)halt('Paused',true)})
try{
 const old=JSON.parse(localStorage.getItem(storageKey))
 if(['1.4.4','1.4.5','1.5.0','1.6.0','1.6.1','1.6.2','1.6.3','1.6.4','1.6.5','1.6.6','1.6.7','1.6.8','1.6.9','1.6.10','1.6.11','1.6.12','1.6.13','1.6.14','1.6.15','1.6.16','1.6.17','1.6.18','1.6.19','1.6.20','1.6.21','1.6.22','1.6.23','1.6.24','1.6.25','1.6.26','1.7.0','1.7.1','1.7.2','1.7.3',release].includes(old?.version)&&old.cfg.bots.length===2&&old.n===old.outcomes.length&&old.n<=old.cfg.games){
  const c=old.cfg,b=c.bots.find(x=>x.id==='B')
  $('discipline').value=c.variant
  $('first').value=c.bots[0].id
  $('second').value=c.bots[1].id
  $('games').value=c.games
  $('seed').value=c.seed
  if(b){$('depth').value=b.depth;$('budget').value=b.ms}
  result=old
  active=!['Stopped','Finished','Gestoppt','Beendet'].includes(old.status)&&old.n<c.games
  $('status').textContent=active?'Paused':old.n===c.games?'Finished':'Stopped'
 }
}catch{}
configure();controls();render()
