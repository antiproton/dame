'use strict'
const field=id=>document.getElementById(id)
const labels={advance:'Advancement',centre:'Center',support:'Support',guard:'Back rank',race:'Promotion race',kingCentre:'King centralization',pressure:'Endgame pressure'}
const kind=field('kind')
const storageSlot=()=> 'dame.training.v1.'+kind.value
let state=null,worker=null
function save(){
 if(!state)return
 try{
  localStorage.setItem(storageSlot(),JSON.stringify(state))
  field('storage').textContent=''
 }catch{field('storage').textContent='Could not save. Export JSON.'}
}
function loadTraining(){
 state=null
 try{
  const old=JSON.parse(localStorage.getItem(storageSlot()))
  if(old?.version==='1.5.0'&&old.kind===kind.value&&validWeights(old.best)&&Array.isArray(old.rounds)){
   state=old
   field('games').value=old.games
   field('seed').value=old.stopped||old.n===old.games?(old.seed+1)>>>0:old.seed
  }
 }catch{field('storage').textContent='Saved run unavailable.'}
 field('backLink').href='index.php?v='+kind.value
 renderTraining()
}
function renderTraining(){
 const t=state,pending=t&&!t.stopped&&t.n<t.games
 const active=readModel(kind.value)
 const best=t?.best||active||parameters(),candidate=pending?proposal(t):null
 const total=pending?t.games:t?.games||+field('games').value
 const n=t?.n||0
 field('status').textContent=worker?'Training in progress':pending?'Paused':t?.stopped?'Finished':t?'Complete':'Ready'
 field('progress').max=total||40
 field('progress').value=n
 field('counter').textContent=n+' / '+total+' Games'
 field('accepted').textContent=(t?.rounds.filter(r=>r.accepted).length||0)+' changes accepted'
 field('detail').textContent=pending?'Round '+(t.rounds.length+1)+' · Test '+t.scores[0]+'/20 · Validation '+t.scores[1]+'/20':''
 const last=t?.rounds.at(-1)
 field('last').textContent=last?'Last round · '+last.scores.join(' and ')+' points out of 20 each · '+(last.accepted?'accepted':'rejected'):''
 field('weights').replaceChildren()
 for(const [key,value] of Object.entries(parameters())){
  const tr=field('weights').insertRow()
  for(const x of [labels[key],value,best[key],candidate&&candidate[key]!==best[key]?candidate[key]:'–'])tr.insertCell().textContent=x
 }
 kind.disabled=!!worker
 field('options').disabled=!!pending
 field('start').disabled=!!pending
 field('start').textContent=t?'New run':'Start training'
 field('pause').disabled=field('stop').disabled=!pending
 field('pause').textContent=worker?'Pause':'Resume'
 field('export').disabled=!t
 field('apply').disabled=!!worker||!t?.rounds.length
 field('reset').disabled=!!worker||!active
 field('model').textContent=active?(JSON.stringify(active)===JSON.stringify(best)?'Trained model active':'Previous model active'):'Default model active'
}
function pauseTraining(){
 worker?.terminate()
 worker=null
 if(state.stopped||state.n===state.games)field('seed').value=(state.seed+1)>>>0
 save()
 renderTraining()
}
function runTraining(){
 try{
  const url=URL.createObjectURL(new Blob([workerSource(state.kind)],{type:'text/javascript'}))
  try{worker=new Worker(url)}finally{URL.revokeObjectURL(url)}
  const current=worker
  const next=()=>current.postMessage(trainingPair(state))
  current.onmessage=({data})=>{
   if(current!==worker)return
   recordPair(state,data.results)
   if(state.n===state.games)return pauseTraining()
   if(state.n%10===0||state.n===2)save()
   renderTraining()
   next()
  }
  current.onerror=()=>{
   if(current!==worker)return
   pauseTraining()
   field('storage').textContent='Calculation interrupted. Progress retained.'
  }
  renderTraining()
  next()
 }catch{
  pauseTraining()
  field('storage').textContent='Could not start training.'
 }
}
kind.onchange=loadTraining
field('games').oninput=renderTraining
field('setup').onsubmit=e=>{
 e.preventDefault()
 if(worker||state&&!state.stopped&&state.n<state.games)return
 state=beginTraining(kind.value,+field('games').value,+field('seed').value,state?.best||readModel(kind.value))
 save()
 runTraining()
}
field('pause').onclick=()=>worker?pauseTraining():runTraining()
field('stop').onclick=()=>{state.stopped=true;pauseTraining()}
field('apply').onclick=()=>{
 try{localStorage.setItem(modelKey(kind.value),JSON.stringify(state.best));renderTraining()}
 catch{field('storage').textContent='Activation failed.'}
}
field('reset').onclick=()=>{
 try{localStorage.removeItem(modelKey(kind.value));renderTraining()}
 catch{field('storage').textContent='Reset failed.'}
}
field('export').onclick=()=>{
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}))
 link.download='dame-training-'+state.kind+'-'+state.seed+'-'+state.n+'.json'
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
window.addEventListener('pagehide',()=>{if(worker)pauseTraining()})
loadTraining()
