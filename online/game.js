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
function showChat(data){
 if(!game?.ready)return
 el('chatBox').hidden=false
 el('chatForm').hidden=el('smileys').hidden=!!game.end
 if(!data.chat||data.chatRev<=chatRev)return
 chatRev=data.chatRev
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
 if(previous?.end&&!g.end){
  el('result').close()
  el('summary').hidden=true
  el('messages').replaceChildren()
  el('message').value=''
  el('chatError').textContent=''
  chatRev=0
 }
 if(!game||game.ready!==g.ready||game.end!==g.end)window.damePresence?.(g.id,token)
 game=g
 selected=g.s===g.me?g.only:-1
 el('lobby').close()
 el('match').hidden=false
 el('kind').value=g.v
 el('discipline').textContent=({de:'German checkers · 8×8',int:'International draughts · 10×10',en:'English checkers · 8×8'})[g.v]
 el('invite').hidden=g.ready
 el('resign').hidden=!g.ready||!!g.end
 if(!g.ready)el('waiting').textContent=g.public?'Table '+id.slice(0,6).toUpperCase()+' is visible in the lobby. Keep this window open.':'This is a private game. Create a new game to appear in the lobby.'
 el('mine').className=g.me===1?'white':''
 el('other').className=g.me===1?'':'white'
 el('you').textContent='You · '+colour(g.me)
 el('opponent').textContent=(g.ready?'Opponent':'Open seat')+' · '+colour(-g.me)
 const count=s=>g.b.filter(p=>p!==3&&p*s>0).length
 el('home').textContent=count(g.me)+' pieces'
 el('away').textContent=count(-g.me)+' pieces'
 el('status').textContent=g.end||(!g.ready?'Waiting for Red …':g.s!==g.me?colour(g.s)+' to move.':g.only>=0?'Keep capturing with the same piece.':g.legal[0][2]>=0?'Your turn · Capture required':'Your turn.')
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
  el('leave').textContent=g.left?'Return to lobby':'End game'
  el('stats').textContent=(g.resigned?colour(g.resigned)+' resigned. ':'')+Math.ceil(g.notes.length/2)+' moves for White, '+Math.floor(g.notes.length/2)+' for Red. Remaining pieces: '+count(1)+' white and '+count(-1)+' red.'+(g.notes.length?' Last move: '+g.notes.at(-1):'')
  if(!el('result').open)el('result').showModal()
 }
}
const lobby=el('lobby')
let lobbyTimer,previousOffers=null
async function refresh(){
 clearTimeout(lobbyTimer)
 if(id||game)return
 try{
  const res=await fetch('online/api.php',{method:'POST',headers:{'Content-Type':'application/json','X-Dame':'1'},
   signal:AbortSignal.timeout(settings.timeoutMs),body:JSON.stringify({action:'list',token})})
  const data=await res.json()
  if(id||game)return
  if(!res.ok)throw Error()
  const key=JSON.stringify(data.offers)
  if(previousOffers===key)return
  previousOffers=key
  const offers=el('offers')
  offers.replaceChildren()
  if(!data.offers.length)offers.textContent='No open games yet. Start one!'
  for(const entry of data.offers){
   const line=document.createElement('div'),label=document.createElement('span')
   const number=document.createElement('small'),button=document.createElement('button')
   label.textContent=({de:'German checkers',int:'International draughts',en:'English checkers'})[entry.v]
   number.textContent='Table '+entry.id.slice(0,6).toUpperCase()
   label.append(number)
   const mine=localStorage.getItem(secretKey(entry.id))
   button.textContent=mine?'Resume':'Join'
   button.onclick=()=>{
    if(busy||id)return
    id=entry.id
    if(mine)token=mine
    return request(mine?'state':'join')
   }
   line.append(label,button)
   offers.append(line)
  }
 }catch{
  previousOffers=null
  el('offers').textContent='Lobby unavailable. Retrying …'
 }finally{
  if(!id&&!game)lobbyTimer=setTimeout(refresh,document.hidden?settings.backgroundMs:settings.lobbyMs)
 }
}
function returnToLobby(message){
 id=''
 el('lobbyError').textContent=message
 if(!lobby.open)lobby.showModal()
 previousOffers=null
 refresh()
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
 el('start').disabled=true
 const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),settings.timeoutMs)
 let delay=settings.gameMs,poll=true
 try{
  const res=await fetch('online/api.php',{method:'POST',headers:{'Content-Type':'application/json','X-Dame':'1'},signal:ctrl.signal,
   body:JSON.stringify({action,id,token,public:true,v:el('kind').value,rev:game?.rev,round:game?.round??0,chatRev,move})})
  const data=await res.json()
  if(data.cancelled||(action==='leave'&&res.ok)){
   poll=false
   localStorage.removeItem(secretKey(id))
   if(localStorage.getItem(recent)===id)localStorage.removeItem(recent)
   location.replace('online.php')
   return
  }
  if(!res.ok){
   if(!game){
    poll=false
    returnToLobby(data.error)
    return
   }
   if(res.status===404){
    el('result').close()
    localStorage.removeItem(secretKey(id))
    if(localStorage.getItem(recent)===id)localStorage.removeItem(recent)
    el('match').hidden=true
    el('messages').replaceChildren()
    game=null
    poll=false
    returnToLobby(data.error)
    return
   }
   el('connection').textContent=data.error
   poll=res.status===409||res.status===422||res.status>=500
   delay=settings.retryMs
   return
  }
  el('connection').textContent=''
  if(data.invite){
   poll=false
   if(!lobby.open)lobby.showModal()
   el('offers').hidden=true
   el('title').textContent='Join game'
   el('intro').textContent='You play Red. White moves first.'
   el('kind').value=data.v
   el('kind').disabled=true
   el('start').textContent='Join as Red'
   el('start').disabled=false
   return
  }
  if(!data.same){
   id=data.id
   if(!game){
    try{saveSeat()}catch{el('connection').textContent='Could not save your seat. Keep this page open.'}
   }
   render(data)
  }
  showChat(data)
  poll=!game.left
 }catch{
  if(!game&&!id){returnToLobby('Could not create game. Please try again.');return}
  delay=settings.retryMs
  if(game?.end)el('rematchStatus').textContent='Connection lost. Please try again.'
  el('connection').textContent=id?'Connection lost. Retrying in '+settings.retryMs/1000+' seconds …':'Could not create game. Please try again.'
 }finally{
  clearTimeout(timeout)
  busy=false
  if(!id)el('start').disabled=false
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
el('cancel').onclick=()=>request('cancel')
lobby.oncancel=()=>{location.href='index.php'}
el('start').onclick=()=>request(id?'join':'create')
window.addEventListener('hashchange',()=>location.reload())
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&game&&!game.left)request('state')})
try{
 token=localStorage.getItem(secretKey(id))||Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('')
 localStorage.setItem('dame.online.check','1')
 localStorage.removeItem('dame.online.check')
 if(idPattern.test(id))request('state')
 else if(id)el('connection').textContent='Invalid invitation link.'
 else{
  lobby.showModal()
  refresh()
  const v=new URLSearchParams(location.search).get('v')
  el('kind').value=['de','en','int'].includes(v)?v:settings.variant
  el('start').disabled=false
  const last=localStorage.getItem(recent)
  if(idPattern.test(last)){
   el('resume').hidden=false
   el('resume').onclick=()=>{location.hash=last}
  }
 }
}catch{el('connection').textContent='Allow local storage for this site.'}
