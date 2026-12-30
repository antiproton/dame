// 24.12.2026 · Home page game offers
(()=>{
'use strict'
const cfg=window.dameConfig
const get=id=>document.getElementById(id)
const form=get('offerForm'),list=get('openOffers'),make=get('makeOffer')
const hostKey='dame.online.offer',recent='dame.online.recent'
const seat=id=>'dame.online.player.'+id
const names={de:'German checkers',en:'English checkers',int:'International draughts'}
const random=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,'0')).join('')
let verified=null
let busy=false,requestNumber=0,timer,known=new Set(),departing=false
const notice=text=>{get('offerNotice').textContent=text}
async function call(action,id,token,v){
 const res=await fetch('online/api.php',{method:'POST',headers:{'X-Dame':'1','Content-Type':'application/json'},
  signal:AbortSignal.timeout(cfg.timeoutMs),body:JSON.stringify({action,id,token,v,public:true,profile:action==='create'?localStorage.getItem('dame.presence.v1'):undefined})})
 const data=await res.json()
 if(!res.ok)throw Object.assign(Error(data.error),{status:res.status})
 return data
}
function controls(){
 const own=localStorage.getItem(hostKey)
 make.textContent=own?'Cancel game offer':'Create online game offer'
 if(own)make.removeAttribute('aria-haspopup')
 else make.setAttribute('aria-haspopup','dialog')
 make.disabled=busy
 get('publish').disabled=busy
 const last=localStorage.getItem(recent)
 get('resumeOnline').hidden=!!own||!last||last!==verified||!localStorage.getItem(seat(last))
}
function openGame(id){
 departing=true
 clearTimeout(timer)
 localStorage.removeItem(hostKey)
 localStorage.setItem(recent,id)
 location.href='online.php#'+id
}
function draw(offers){
 const box=get('offers')
 const keys=new Set(offers.map(o=>o.id))
 const incoming=offers.some(o=>!known.has(o.id))
 offers.sort((a,b)=>cfg.offerOrder==='newest'?a.age-b.age:b.age-a.age)
 if(incoming||keys.size!==known.size||!box.children.length){
  box.replaceChildren()
  if(!offers.length)box.textContent='No open offers.'
  for(const entry of offers){
   const line=document.createElement('div'),label=document.createElement('span')
   const age=document.createElement('small'),join=document.createElement('button')
   label.textContent=names[entry.v]
   label.append(age)
   join.textContent='Join'
   join.onclick=()=>act('join',entry.id)
   line.append(label,join)
   box.append(line)
  }
 }
 offers.forEach((entry,i)=>{
  const clock=[Math.floor(entry.age/60),entry.age%60].map(n=>String(n).padStart(2,'0')).join(':')
  box.children[i].children[0].children[0].textContent='Table '+entry.id.slice(0,6).toUpperCase()+(cfg.showWaitTime?' · '+clock:'')
 })
 if(incoming&&cfg.autoShowOffers&&!document.querySelector('dialog[open]'))list.showModal()
 known=keys
}
async function act(action,id){
 if(busy||departing)return
 busy=true
 clearTimeout(timer)
 controls()
 const token=random()
 try{
  get('joinError').textContent=get('createError').textContent=''
  if(action==='create'){
   const data=await call(action,null,token,get('offerKind').value)
   localStorage.setItem(seat(data.id),token)
   form.close()
   if(data.ready)return openGame(data.id)
   localStorage.setItem(hostKey,data.id)
   notice('Offer published. Waiting for Red …')
   window.damePresence?.(data.id,token)
  }else if(action==='cancel'){
   await call(action,id,localStorage.getItem(seat(id)))
   localStorage.removeItem(hostKey)
   localStorage.removeItem(seat(id))
   notice('')
   window.damePresence?.()
  }else if(action==='join'){
   if(localStorage.getItem(hostKey)||localStorage.getItem(seat(id)))return
   localStorage.setItem(seat(id),token)
   await call(action,id,token)
   openGame(id)
  }
 }catch(e){
  const msg=e.status?e.message:'Unable to connect. Please try again.'
  if(action==='join'&&e.status)localStorage.removeItem(seat(id))
  get(action==='join'?'joinError':action==='create'?'createError':'offerNotice').textContent=msg
 }finally{
  busy=false
  controls()
  if(!departing)refresh()
 }
}
async function refresh(manual=false,resumeId=null){
 clearTimeout(timer)
 if(busy||departing)return
 const current=++requestNumber
 const own=localStorage.getItem(hostKey)
 try{
  if(own){
   const token=localStorage.getItem(seat(own))
   const data=await call('state',own,token)
   if(current!==requestNumber||busy||localStorage.getItem(hostKey)!==own)return
   if(data.ready)return openGame(own)
   notice('Offer published. Waiting for Red …')
   if(!manual&&!list.open)return
  }
  {
   const last=localStorage.getItem(recent)
   const saved=last&&localStorage.getItem(seat(last))
   const valid=last&&/^[a-f0-9]{32}$/.test(last)&&saved&&/^[a-f0-9]{64}$/.test(saved)
   const data=await call('list',valid?last:null,valid?saved:random())
   if(current!==requestNumber||busy||localStorage.getItem(hostKey))return
   verified=null
   if(last&&localStorage.getItem(recent)===last&&localStorage.getItem(seat(last))===saved){
    if(valid&&data.resume===true){
     verified=last
     if(resumeId===last)return openGame(last)
    }else if(data.resume===false){
     localStorage.removeItem(recent)
     if(resumeId===last)notice('Game not found or expired.')
    }
   }
   const offers=data.offers.filter(o=>!localStorage.getItem(seat(o.id)))
   if(!own&&manual&&cfg.directJoin&&offers.length===1)return act('join',offers[0].id)
   draw(offers)
   for(const line of get('offers').children)line.children[1].disabled=!!own
   if(own)get('joinError').textContent='Withdraw your offer before joining another game.'
  }
  if(manual&&!list.open)list.showModal()
 }catch(e){
  if(current!==requestNumber||departing)return
  if(own&&[400,403,404].includes(e.status)&&localStorage.getItem(hostKey)===own){
   localStorage.removeItem(hostKey)
   localStorage.removeItem(seat(own))
  }
  notice(e.status?e.message:'Unable to connect. Please try again.')
 }finally{
  if(!departing&&!busy&&current===requestNumber){
   controls()
   clearTimeout(timer)
   timer=setTimeout(()=>refresh(),document.hidden?cfg.backgroundMs:cfg.offerRefreshMs)
  }
 }
}
try{
 localStorage.setItem('dame.online.check','1')
 localStorage.removeItem('dame.online.check')
 make.onclick=()=>{
  const own=localStorage.getItem(hostKey)
  if(own)return act('cancel',own)
  get('offerKind').value=get('variant').value
  get('createError').textContent=''
  form.showModal()
 }
 get('publish').onclick=()=>act('create')
 get('cancelForm').onclick=()=>form.close()
 get('closeOffers').onclick=()=>list.close()
 get('waitingPlayers').onclick=()=>refresh(true)
 get('resumeOnline').onclick=()=>refresh(false,verified)
 window.addEventListener('pageshow',e=>{if(e.persisted){departing=false;verified=null;controls();refresh()}})
 const pending=localStorage.getItem(hostKey)
 if(pending)window.damePresence?.(pending,localStorage.getItem(seat(pending)))
 controls()
 refresh()
}catch{make.disabled=true;notice('Allow local storage for this site.')}
})()
