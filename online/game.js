// 22.12.2026 · 1.6.1 · Only the server commits moves.
'use strict'
const settings=window.dameConfig
const el=id=>document.getElementById(id)
const idPattern=/^[a-f0-9]{32}$/
let polling=false,queued=null
let id=location.hash.slice(1),token,game,selected=-1,timer,busy=false
const recent='dame.online.recent'
const secretKey=key=>'dame.online.player.'+key
const colour=s=>s===1?'White':'Red'
function saveSeat(){
 localStorage.setItem(secretKey(id),token)
 localStorage.setItem(recent,id)
 history.replaceState(null,'','online.php#'+id)
}
let chatRev=0
let soundOn=settings.sound!==false
try{
 const saved=localStorage.getItem('dame.sound')
 if(saved)soundOn=saved==='on'
}catch{}
const moveSounds=createMoveSounds(()=>soundOn)
const soundSwitch=el('onlineSound')
function soundLabel(){
 soundSwitch.textContent=soundOn?'Sound off':'Sound on'
 soundSwitch.setAttribute('aria-pressed',String(soundOn))
}
soundLabel()
soundSwitch.onclick=()=>{
 soundOn=!soundOn
 if(soundOn)moveSounds.unlock()
 if(!soundOn)window.openingVoice?.stop()
 soundLabel()
 try{localStorage.setItem('dame.sound',soundOn?'on':'off')}catch{}
}
const readSwitch=el('readChat')
let readEnabled=settings.chatSpeech===true
try{
 const saved=localStorage.getItem('dame.chatSpeech')
 if(saved!==null&&saved!==undefined)readEnabled=saved==='on'
}catch{}
function speechNotice(){
 el('speechNotice').textContent='Speech unavailable'
}
function updateSpeech(){
 readSwitch.disabled=!window.chatVoice?.supported
 if(readSwitch.disabled){readEnabled=false;speechNotice()}
 readSwitch.textContent=readEnabled?'Stop reading':'Read aloud'
}
readSwitch.onclick=()=>{
 readEnabled=!readEnabled
 if(!readEnabled)window.chatVoice?.stop()
 el('speechNotice').textContent=''
 try{localStorage.setItem('dame.chatSpeech',readEnabled?'on':'off')}catch{}
 updateSpeech()
}
updateSpeech()
function chatSound(){
 if(!soundOn||!settings.chatSound||typeof Audio==='undefined')return
 const sound=new Audio('audio/chat.mp3')
 sound.volume=0.65
 sound.play().catch(()=>{})
}
for(const icon of settings.smileys){
 const button=document.createElement('button')
 button.type='button'
 button.textContent=icon
 button.onclick=()=>{
  const input=el('message')
  const start=input.selectionStart,end=input.selectionEnd
  const next=input.value.slice(0,start)+icon+input.value.slice(end)
  if([...next].length<=settings.chatLength){
   input.setRangeText(icon,start,end,'end')
   el('chatError').textContent=''
  }else el('chatError').textContent='Maximum '+settings.chatLength+' characters.'
  input.focus()
 }
 el('smileys').append(button)
}
function showChat(data,silent=false){
 if(!game?.ready)return
 el('chatForm').hidden=el('smileys').hidden=!!game.end
 if(!data.chat||data.chatRev<=chatRev)return
 const added=Math.min(data.chat.length,data.chatRev-chatRev)
 chatRev=data.chatRev
 if(!silent&&soundOn){
  chatSound()
  for(let i=1;i<added;i++)setTimeout(chatSound,220*i)
 }
 if(!silent&&readEnabled){
  for(const item of data.chat.slice(-added)){
   if(item.side===-game.me)window.chatVoice.read(item.text,speechNotice)
  }
 }
 const messages=el('messages')
 messages.replaceChildren()
 for(const item of data.chat){
  const line=document.createElement('div'),who=document.createElement('strong')
  const mine=item.side===game.me
  if(mine)line.className='mine'
  who.textContent=(mine?'You':colour(item.side))+' · '
  line.append(who,item.text)
  messages.append(line)
 }
 messages.scrollTop=messages.scrollHeight
}
el('chatForm').onsubmit=async event=>{
 event.preventDefault()
 const input=el('message'),text=input.value.trim()
 if(!text||!game?.ready||game.end||el('send').disabled)return
 if([...text].length>settings.chatLength){el('chatError').textContent='Maximum '+settings.chatLength+' characters.';return}
 el('send').disabled=true
 el('chatError').textContent=''
 try{
  const response=await fetch('online/api.php',{method:'POST',headers:{'X-Dame':'1','Content-Type':'application/json'},
   signal:AbortSignal.timeout(settings.timeoutMs),body:JSON.stringify({action:'chat',id,token,text,chatRev,round:game.round??0})})
  const data=await response.json()
  if(!response.ok){el('chatError').textContent=data.error;return}
  if(input.value.trim()===text)input.value=''
  showChat(data)
 }catch{el('chatError').textContent='Delivery unconfirmed. Check your connection.'}
 finally{el('send').disabled=false}
}
function board(){
 const g=game,n=Math.sqrt(g.b.length),myTurn=g.ready&&!g.end&&g.s===g.me
 const list=myTurn?g.legal:[]
 const grid=el('board')
 grid.style.setProperty('--side',n)
 grid.replaceChildren()
 for(let j=0;j<g.b.length;j++){
  const i=g.me===1?j:g.b.length-1-j,x=i%n,y=Math.floor(i/n),piece=g.b[i]
  const can=list.some(m=>m[0]===i)
  const move=list.find(m=>m[0]===selected&&m[1]===i)
  const cell=document.createElement('button')
  cell.className=[(x+y)%2?'dark':'',g.last.slice(0,2).includes(i)?'last':'',can?'can':'',i===selected||can&&selected<0&&list[0][2]>=0?'chosen':'',move?'target':''].join(' ')
  cell.tabIndex=can||move?0:-1
  cell.setAttribute('aria-label',String.fromCharCode(97+x)+(n-y)+(piece&&piece!==3?' '+colour(Math.sign(piece))+(Math.abs(piece)===2?' king':''):move?' Target':''))
  if(piece&&piece!==3)cell.innerHTML='<i class="'+(piece>0?'white':'')+'">'+(Math.abs(piece)===2?'<svg><use href="#c"/></svg>':'')+'</i>'
  cell.onclick=()=>{
   if(move)request('move',move)
   else if(can&&g.only<0){selected=selected===i?-1:i;board()}
  }
  grid.append(cell)
 }
}
function render(g){
 const previous=game
 if(g.end||g.notes.length)window.openingVoice?.stop()
 else if(g.ready&&g.s===1&&(!previous||previous.round!==g.round)){
  const mark=id+':'+(g.round??0)
  let fresh=true
  try{
   fresh=localStorage.getItem('dame.opening.'+id)!==mark
   localStorage.setItem('dame.opening.'+id,mark)
  }catch{}
  if(fresh&&soundOn)window.openingVoice?.announce()
 }
 if(previous?.end&&!g.end){
  window.chatVoice?.stop()
  el('result').close()
  el('summary').hidden=true
  el('messages').replaceChildren()
  el('message').value=''
  el('chatError').textContent=''
  chatRev=0
 }
 if(!game||game.ready!==g.ready||game.end!==g.end)window.damePresence?.(g.id,token)
 // A multiple capture extends the current notation without adding a turn.
 if(previous && previous.round===g.round && g.last.length===3 &&
    (previous.notes.length!==g.notes.length || previous.notes.at(-1)!==g.notes.at(-1))){
  moveSounds.move(g.last,previous.b[g.last[0]],g.b[g.last[1]],g.end)
 }
 game=g
 selected=g.s===g.me?g.only:-1
 el('match').hidden=false
 el('discipline').textContent=({de:'German checkers · 8×8',int:'International draughts · 10×10',en:'English checkers · 8×8'})[g.v]
 el('resign').hidden=!g.ready||!!g.end
 el('mine').className=g.me===1?'white':''
 el('other').className=g.me===1?'':'white'
 el('you').textContent='You · '+colour(g.me)
 el('opponent').textContent=(g.ready?'Opponent':'Open seat')+' · '+colour(-g.me)
 const count=s=>g.b.filter(p=>p!==3&&p*s>0).length
 el('home').textContent=count(g.me)+' pieces'
 el('away').textContent=count(-g.me)+' pieces'
 const inactive=g.end||(!g.ready?'Waiting for Red …':'')
 el('status').hidden=!inactive
 el('status').textContent=inactive
 el('awayTurn').textContent=inactive?'':g.s!==g.me?colour(g.s)+' to move.':
  g.only>=0?'Keep capturing with the same piece.':g.legal[0][2]>=0?'Your turn · Capture required':'Your turn.'
 const log=el('history')
 log.replaceChildren()
 for(let i=0;i<g.notes.length;i+=2){
  const line=document.createElement('div')
  line.textContent=(1+i/2)+'. '+g.notes.slice(i,i+2).join('   ·   ')
  log.append(line)
 }
 log.scrollTop=log.scrollHeight
 board()
 if(g.end){
  el('confirmResign').close()
  el('summary').hidden=false
  const won=g.end===colour(g.me)+' wins!'
  el('winner').textContent=g.end.startsWith('Draw')?g.end:won?'You won!':'You lost!'
  const waiting=g.offer===g.me
  el('rematch').disabled=waiting
  el('rematch').hidden=!!g.left
  el('rematch').textContent=waiting?'Waiting …':g.offer?'Accept rematch':'Next game'
  el('rematchStatus').textContent=g.left?'Your opponent left the table.':waiting?'Waiting for your opponent to accept.':g.offer?'Your opponent wants another game.':''
  el('leave').textContent=g.left?'Back to home':'End game'
  el('stats').textContent=(g.resigned?colour(g.resigned)+' resigned. ':'')+Math.ceil(g.notes.length/2)+' moves for White, '+Math.floor(g.notes.length/2)+' for Red. Remaining pieces: '+count(1)+' white and '+count(-1)+' red.'+(g.notes.length?' Last move: '+g.notes.at(-1):'')
  if(!el('result').open)el('result').showModal()
 }
}
async function request(action,move){
 if(busy){
  if(action==='leave'||action==='rematch'||action==='resign')queued={action,round:game?.round}
  else if(polling&&action==='move'&&queued?.action!=='resign')queued={action,move,rev:game.rev}
  return
 }
 polling=action==='state' 
 busy=true
 clearTimeout(timer)
 const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),settings.timeoutMs)
 let delay=settings.gameMs,poll=true
 try{
  const res=await fetch('online/api.php',{method:'POST',headers:{'Content-Type':'application/json','X-Dame':'1'},signal:ctrl.signal,
   body:JSON.stringify({action,id,token,rev:game?.rev,round:game?.round??0,chatRev,move,callRev:window.calls?.revision})})
  const data=await res.json()
  if(data.cancelled||(action==='leave'&&res.ok)){
   poll=false
   localStorage.removeItem(secretKey(id))
   if(localStorage.getItem(recent)===id)localStorage.removeItem(recent)
   location.replace('index.php')
   return
  }
  if(!res.ok){
   if(!game&&[403,404].includes(res.status)){
    poll=false
    if(localStorage.getItem(recent)===id)localStorage.removeItem(recent)
    if(res.status===404)localStorage.removeItem(secretKey(id))
    location.replace('index.php')
    return
   }
   if(!game){
    poll=false
    el('connection').textContent=data.error
    return
   }
   if(res.status===404){
    el('result').close()
    localStorage.removeItem(secretKey(id))
    if(localStorage.getItem(recent)===id)localStorage.removeItem(recent)
    el('match').hidden=true
    el('messages').replaceChildren()
    window.calls?.reset()
    game=null
    poll=false
    el('connection').textContent=data.error
    return
   }
   el('connection').textContent=data.error
   poll=res.status===409||res.status===422||res.status>=500
   delay=settings.retryMs
   return
  }
  el('connection').textContent=''
  if(data.invite||data.ready===false){
   poll=false
   location.replace('index.php')
   return
  }
  const firstLoad=!game
  if(!data.same){
   id=data.id
   if(!game){
    try{saveSeat()}catch{el('connection').textContent='Could not save your seat. Keep this page open.'}
   }
   render(data)
  }
  window.calls?.update(data)
  showChat(data,firstLoad)
  poll=!game.left
 }catch{
  delay=settings.retryMs
  if(game?.end)el('rematchStatus').textContent='Connection lost. Please try again.'
  el('connection').textContent=id?'Connection lost. Retrying in '+settings.retryMs/1000+' seconds …':'Could not create game. Please try again.'
 }finally{
  clearTimeout(timeout)
  busy=false
  const pending=queued
  queued=null
  if(['leave','rematch'].includes(pending?.action)&&game?.end&&game.round===pending.round)request(pending.action)
  else if(pending?.action==='resign'&&game?.ready&&!game.end)request('resign')
  else if(pending?.action==='move'&&poll&&game?.rev===pending.rev&&delay===settings.gameMs)request('move',pending.move)
  else if(id&&poll)timer=setTimeout(()=>request('state'),document.hidden?settings.backgroundMs:delay)
 }
}
el('resign').onclick=()=>{
 if(!game?.ready||game.end)return
 el('consequence').textContent=colour(-game.me)+' wins the game. This cannot be undone.'
 el('confirmResign').showModal()
}
el('keepPlaying').onclick=()=>el('confirmResign').close()
el('confirmLoss').onclick=()=>{
 el('confirmResign').close()
 if(game?.ready&&!game.end)return request('resign')
}
el('rematch').onclick=()=>request('rematch')
el('leave').onclick=()=>request('leave')
el('summary').onclick=()=>el('result').showModal()
el('closeResult').onclick=()=>el('result').close()
window.addEventListener('hashchange',()=>location.reload())
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&game&&!game.left)request('state')})
try{
 token=localStorage.getItem(secretKey(id))
 if(idPattern.test(id)&&token)request('state')
 else location.replace('index.php')
}catch{el('connection').textContent='Allow local storage for this site.'}
