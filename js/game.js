const defaults=window.dameConfig
if(defaults){
 level.value=String(defaults.level)
 speed.value=String(defaults.speed)
 document.documentElement.style.setProperty('--boardMax',defaults.boardMax+'px')
}
const selector=document.getElementById('variant')
if(playingWeights)document.getElementById("modelInfo").hidden=false
selector.value=variant

selector.onchange=()=>location.search='?v='+selector.value
document.documentElement.style.setProperty('--side',side)
if(international||variant==='en'){
 const paragraphs=document.querySelectorAll('#rules p')
 paragraphs[0].textContent='White starts at the bottom and moves first. Men move one square diagonally forward and capture '+(international?'forward and backward.':'forward only.')
 paragraphs[1].textContent='Captures and follow-up jumps are mandatory. '+(international?'Choose a sequence that captures the most pieces. Captured pieces block the board until the turn ends.':'Choose any available capture sequence.')
 paragraphs[2].textContent='A man ending its turn on the far rank becomes a king. Kings '+(international?'move any distance diagonally and can land on any empty square beyond a captured piece up to the next obstacle.':'move one square diagonally in either direction and jump adjacent opponents.')
}
let g,historyList,notes,ms,sel,last,duel=false,paused=false,timer,end
function mode(v){if(v!==duel){duel=v;resetGame()}}
function resetGame(idle=false){
 g={b:Array.from({length:side*side},(_,i)=>(i%side+row(i))%2?(row(i)<side/2-1?-1:row(i)>side/2?1:0):0),s:1,only:-1,q:0}
 historyList=[];notes=[];sel=-1;last=[];paused=idle;draw()
 if(!idle&&enabled)window.openingVoice?.announce()
 else window.openingVoice?.stop()
}
let audioCtx, enabled=defaults?.sound??true
const soundButton=document.getElementById('sound')
try{const saved=localStorage.getItem('dame.sound');if(saved)enabled=saved==='on'}catch{}
function soundLabel(){
 soundButton.textContent=enabled?'Sound on':'Sound off'
 soundButton.setAttribute('aria-pressed',String(enabled))
}
soundLabel()
function unlock(){
 if(!enabled)return
 try{
  audioCtx??=new AudioContext()
  if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{})
 }catch{}
}
document.addEventListener('click',unlock,true)
document.addEventListener('keydown',unlock,true)
function tone(...notes){
 if(!enabled||!audioCtx)return
 try{
 notes.forEach((hz,i)=>{
  const t=audioCtx.currentTime+i*.12, osc=audioCtx.createOscillator(), gain=audioCtx.createGain()
  osc.type='sine'
  osc.frequency.value=hz
  gain.gain.setValueAtTime(0,t)
  gain.gain.linearRampToValueAtTime(.14,t+.006)
  gain.gain.exponentialRampToValueAtTime(.0001,t+.16)
  osc.connect(gain).connect(audioCtx.destination)
  osc.start(t);osc.stop(t+.17)
 })
 }catch{}
}
function toggleSound(){
 enabled=!enabled
 if(!enabled)window.openingVoice?.stop()
 soundLabel()
 try{localStorage.setItem('dame.sound',enabled?'on':'off')}catch{}
 if(enabled){unlock();tone(660)}
}
function play(m){
 window.openingVoice?.stop()
 const before=g.b[m[0]]
 if(g.only<0){historyList.push({g,last});notes.push(nameOf(m[0]))}
 notes[notes.length-1]+=(m[2]<0?'–':'×')+nameOf(m[1])
 g=after(g,m);sel=g.only;last=m;draw()
 if(end)end==='Draw'?tone(440,440):tone(523,659,784,1047)
 else if(Math.abs(before)<Math.abs(g.b[m[1]]))tone(523,784,1047)
 else if(m[2]>=0)tone(340,190)
 else tone(260)
}
function back(){
 if(!historyList.length)return
 do{({g,last}=historyList.pop());notes.pop()}while(!duel&&g.s<0&&historyList.length)
 paused=duel;sel=-1;draw()
}
function clickCell(i){
 if(end||paused||duel||g.s<0)return
 let m=ms.find(x=>x[0]===sel&&x[1]===i)
 if(m)return play(m)
 if(g.only<0){sel=ms.some(x=>x[0]===i)&&i!==sel?i:-1;draw()}
}
// 21.12.2026 · 1.4.3 · Game summary
const summary=document.getElementById('resultDialog')
const showResultButton=document.getElementById('showResult')
const shade=document.getElementById('resultShade')
function openResult(){
 if(summary.open)return
 try{
  summary.showModal()
  if(summary.open)return
 }catch{}
 // Embedded browsers may lack a working native dialog.
 shade.hidden=false
 summary.setAttribute('open','')
 summary.setAttribute('aria-modal','true')
 document.getElementById('reviewGame').focus()
}
function closeResult(){
 if(!shade.hidden){
  shade.hidden=true
  summary.removeAttribute('open')
  summary.removeAttribute('aria-modal')
 }else if(summary.open)summary.close()
}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!shade.hidden)closeResult()
})
showResultButton.onclick=openResult
document.getElementById('reviewGame').onclick=closeResult
document.getElementById('restartGame').onclick=()=>{closeResult();resetGame()}
document.getElementById('finishGame').onclick=()=>{
 closeResult()
 resetGame(true)
 selector.focus?.()
}
function displayResult(repeat,kings){
 const set=(id,value)=>{document.getElementById(id).textContent=value}
 const loser=g.s>0?'White':'Red'
 const names={de:'German checkers',en:'English checkers',int:'International draughts'}
 set('matchType',(names[variant]||names.de)+' · '+(duel?'Bot vs. Bot':'Human vs. Bot'))
 set('resultTitle',kings?'Draw – King vs. king':duel||ms.length?end:g.s===1?'You lost!':'You won!')
 set('reason',!ms.length
  ?loser+(g.b.some(p=>p*g.s>0)?' has no legal moves.':' has no pieces left.')
  :kings?'Neither king can capture immediately.'
  :repeat?'The same position occurred three times with the same side to move.':'80 turns without a capture or promotion.')
 const stats=document.getElementById('resultStats')
 stats.replaceChildren()
 function line(label,measure){
  const tr=document.createElement('tr')
  for(const item of [label,measure(1),measure(-1)]){
   const cell=document.createElement(typeof item==='string'?'th':'td')
   cell.textContent=item
   tr.append(cell)
  }
  stats.append(tr)
 }
 line('Moves',s=>historyList.filter(h=>h.g.s===s).length)
 line('Captures',s=>notes.reduce((n,m,i)=>n+(historyList[i].g.s===s?m.split('×').length-1:0),0))
 line('Pieces left',s=>g.b.filter(p=>p*s>0).length)
 line('Kings remaining',s=>g.b.filter(p=>p===2*s).length)
 set('lastMove',notes.length?'Last move · '+notes[notes.length-1]:'')
 openResult()
}
function draw(){
 clearTimeout(timer)
 ms=moves(g.b,g.s,g.only)
 let repeat=g.only<0&&historyList.filter(h=>h.g.s===g.s&&h.g.b.join()==g.b.join()).length>=2
 const kings=kingDraw(g,ms)
 const previousEnd=end
 end=!ms.length?(g.s>0?'Red':'White')+' wins!':kings||repeat||g.q>=80?'Draw':''
 let auto=duel||g.s<0
 human.className=duel?'':'on';bots.className=duel?'on':''
 tempo.hidden=!duel
 undo.disabled=!historyList.length;pause.disabled=!!end
 pause.textContent=paused?'Resume':'Pause'
 red.textContent='Bot · Red';ivory.textContent=(duel?'Bot':'You')+' · White'
 rc.textContent=g.b.filter(p=>p<0).length+' pieces';wc.textContent=g.b.filter(p=>p>0&&p!==3).length+' pieces'
 rt.textContent=!end&&!paused&&g.s<0?'To move':'';wt.textContent=!end&&!paused&&g.s>0?'To move':''
 hint.textContent=end||(paused?'Game paused':auto?'Bot is thinking …':g.only>=0?'Continue capturing with the same piece.':sel>=0?'Choose a highlighted square.':ms[0][2]>=0?'Capture required. Select a highlighted piece.':'Select a white piece.')
 board.replaceChildren()
 g.b.forEach((p,i)=>{
 if(p===3)p=0
 let el=document.createElement('button'),can=ms.some(m=>m[0]===i),target=!auto&&ms.some(m=>m[0]===sel&&m[1]===i)
 el.className=[(i%side+row(i))%2?'dark':'',last.slice(0,2).includes(i)?'last':'',i===sel||!auto&&sel<0&&can&&ms[0][2]>=0?'chosen':'',target?'target':'',can&&!auto?'can':''].join(' ')
 el.setAttribute('aria-label',nameOf(i)+(p?(p>0?' White':' Red')+(Math.abs(p)==2?' king':''):target?' Target':''))
 el.tabIndex=!auto&&(can||target)?0:-1
 el.onclick=()=>clickCell(i)
 if(p)el.innerHTML='<i class="'+(p>0?'white':'')+'">'+(Math.abs(p)==2?'<svg><use href="#c"/></svg>':'')+'</i>'
 board.append(el)
 })
 count.textContent=notes.length+(notes.length===1?' Move':' Moves')
 log.innerHTML=notes.length?'':'<p>No moves yet</p>'
 for(let i=0;i<notes.length;i+=2)log.innerHTML+='<div><span>'+(1+i/2)+'.</span><b>'+notes[i]+'</b><span>'+(notes[i+1]||'')+'</span></div>'
 log.scrollTop=log.scrollHeight
 saveGame()
 showResultButton.hidden=!end
 if(end&&!previousEnd)displayResult(repeat,kings)
 if(!end)closeResult()
 if(!end&&!paused&&auto)timer=setTimeout(()=>play((g.s===1?whiteBot:redBot)(g,ms,+level.value)),duel?+speed.value:(defaults?.botDelayMs??720))
}
const slot=variant==='de'?'dame.game.v1':'dame.game.v1.'+variant
const slider=document.getElementById('sizeSlider')
let preferred=0
function resizeBoard(){
 const width=Math.max(1,Math.floor(document.querySelector('main').clientWidth))
 const max=Math.min(defaults?.boardMax??800,width)
 const initial=Math.min(608,Math.max(440,window.innerHeight-274),width>=770?width-370:width)
 slider.min=Math.min(260,max)
 slider.max=max
 slider.value=Math.min(max,preferred||initial)
 paintSize()
}
function paintSize(){
 document.documentElement.style.setProperty('--size',slider.value+'px')
 document.getElementById('sizeValue').textContent=slider.value+' px'
}
function saveGame(){
 try{
  localStorage.setItem(slot,JSON.stringify({g,historyList,notes,sel,last,duel,paused,preferred,level:level.value,speed:speed.value}))
  storageWarning.hidden=true
 }catch{storageWarning.hidden=false}
}
function restoreGame(){
 try{
  const v=JSON.parse(localStorage.getItem(slot))
  const valid=p=>p&&Array.isArray(p.b)&&p.b.length===side*side&&p.b.every(x=>[-2,-1,0,1,2,3].includes(x))&&
   [1,-1].includes(p.s)&&Number.isInteger(p.only)&&p.only>=-1&&p.only<side*side&&Number.isInteger(p.q)
  if(!v||!valid(v.g)||!Array.isArray(v.last)||!Array.isArray(v.notes)||
   !v.notes.every(n=>typeof n==='string'&&/^[a-j](?:10|[1-9])([–×][a-j](?:10|[1-9]))+$/.test(n))||
   !Array.isArray(v.historyList)||v.historyList.length!==v.notes.length||
   !v.historyList.every(h=>valid(h.g)&&Array.isArray(h.last))||
   !['1','3','5'].includes(v.level)||!['270','950','2000'].includes(v.speed))return false
  ;({g,historyList,notes,sel,last,duel,paused}=v)
  level.value=v.level
  speed.value=v.speed
  preferred=Math.min(defaults?.boardMax??800,Number(v.preferred)||0)
  return true
 }catch{return false}
}
slider.oninput=()=>{preferred=+slider.value;paintSize()}
slider.onchange=saveGame
window.addEventListener('resize',resizeBoard)
level.onchange=saveGame
speed.onchange=draw
const restored=restoreGame()
resizeBoard()
if(restored)draw()
else resetGame()
