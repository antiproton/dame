// Browser simulation using the live PHP test server.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const script=fs.readFileSync(__dirname+'/game.js','utf8')
function client(page,base,hash='',store=new Map()){
 const item=()=>({style:{setProperty(){}},children:[],selectedOptions:[{text:'Dame'}],focus(){},setRangeText(icon,start,end){this.value=this.value.slice(0,start)+icon+this.value.slice(end)},setAttribute(k,v){this[k]=v},removeAttribute(k){delete this[k]},showModal(){this.open=true},close(){this.open=false},append(...x){this.children.push(...x)},replaceChildren(){this.children=[]}})
 const els={},location={hash,search:'',href:base+'online.php'+hash,hostname:'localhost',replace(url){this.href=url}}
 for(const [,id] of page.matchAll(/ id="(\w+)"/g))els[id]=item()
 if(els.variant)els.variant.value='de'
 let tick
 const sounds=[]
 const ctx=vm.createContext({
  Audio:class{constructor(path){this.path=path}async play(){sounds.push(this.path)}},
  location,crypto:require('node:crypto').webcrypto,URLSearchParams,AbortSignal,AbortController,
  localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},
  document:{querySelector:()=>Object.values(els).find(x=>x.open),getElementById:k=>els[k],createElement:item,addEventListener(){}},
  history:{replaceState(a,b,url){location.href=base+url}},
  window:{dameConfig:JSON.parse(page.split('window.dameConfig=')[1].split(';</script>')[0]),addEventListener(){}},fetch:(url,opts)=>fetch(base+url,opts),clearTimeout,setTimeout:(fn,ms)=>ms===10000?setTimeout(fn,ms):(tick=fn,null)
 })
 const evalJS=expr=>vm.runInContext(expr,ctx)
 if(els.makeOffer){
  evalJS(fs.readFileSync(__dirname+'/offers.js','utf8'))
  return {els,evalJS,store,location,refresh:async()=>{for(let i=0;i<200&&!tick;i++)await new Promise(r=>setTimeout(r,10));await tick()}}
 }
 ctx.window.speechSynthesis={speak(line){sounds.push(line.text);line.onend()},getVoices:()=>[],cancel(){}}
 ctx.window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}}
 evalJS(fs.readFileSync(__dirname+'/../js/announcement.js','utf8'))
 ctx.AudioContext=class{
  createOscillator(){return {frequency:{},connect:g=>g,start(){sounds.push(this.frequency.value)},stop(){}}}
  createGain(){return {connect(){},gain:{setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}}}}
 }
 evalJS(fs.readFileSync(__dirname+'/../js/move-sounds.js','utf8'))
 evalJS(script)
 async function wait(){
  for(let i=0;i<200&&evalJS('busy');i++)await new Promise(r=>setTimeout(r,10))
  assert(!evalJS('busy'))
  assert(!els.connection.textContent,els.connection.textContent)
 }
 return {els,evalJS,wait,store,sounds}
}
module.exports=async(page,base)=>{
 const home=await (await fetch(base+'index.php')).text()
 const host=client(home,base),guest=client(home,base)
 host.els.makeOffer.onclick()
 assert(host.els.offerForm.open)
 await host.els.publish.onclick()
 assert.equal(host.els.makeOffer.textContent,'Cancel game offer')
 assert(!host.els.makeOffer['aria-haspopup'])
 await host.els.makeOffer.onclick()
 assert(!host.store.has('dame.online.offer'))
 assert.equal(host.els.makeOffer['aria-haspopup'],'dialog')
 host.els.makeOffer.onclick()
 await host.els.publish.onclick()
 await guest.refresh()
 assert(guest.els.openOffers.open)
 guest.els.closeOffers.onclick()
 await guest.refresh()
 assert(!guest.els.openOffers.open)
 await guest.els.waitingPlayers.onclick()
 assert(guest.els.openOffers.open)
 await guest.els.offers.children[0].children[1].onclick()
 await host.refresh()
 const hash='#'+guest.location.href.split('#')[1]
 assert.equal(hash.length,33)
 assert.equal(host.location.href,'online.php'+hash)
 const w=client(page,base,hash,host.store)
 const r=client(page,base,hash,guest.store)
 await w.wait()
 await r.wait()
 for(const c of [w,r])assert.deepEqual(c.sounds,['Weiß ist am Zug.'])
 const again=client(page,base,hash,w.store)
 await again.wait()
 assert.deepEqual(again.sounds,[])
 w.els.message.value='Hello <b>Red</b>'
 w.els.message.selectionStart=w.els.message.selectionEnd=5
 w.els.smileys.children[0].onclick()
 assert.equal(w.els.message.value,'Hello🙂 <b>Red</b>')
 await w.els.chatForm.onsubmit({preventDefault(){}})
 await r.evalJS("request('state')")
 assert.equal(r.els.messages.children[0].children[1],'Hello🙂 <b>Red</b>')
 assert.equal(w.els.message.value,'')
 const spoken='Hello🙂 <b>Red</b>'
 assert(!w.sounds.includes(spoken))
 assert.equal(r.sounds.filter(x=>x===spoken).length,1)
 const restoredRed=client(page,base,hash,r.store)
 await restoredRed.wait()
 assert.deepEqual(restoredRed.sounds,[])
 assert.equal(r.els.readChat.textContent,'Stop reading')
 r.els.readChat.onclick()
 assert.equal(r.els.readChat.textContent,'Read aloud')
 const muted=client(page,base,hash,r.store)
 await muted.wait()
 assert.equal(muted.els.readChat.textContent,'Read aloud')
 muted.evalJS("showChat({chatRev:2,chat:[{side:1,text:'Muted'}]})")
 assert.deepEqual(muted.sounds,['audio/chat.mp3'])
 muted.els.readChat.onclick()
 muted.els.onlineSound.onclick()
 muted.evalJS("showChat({chatRev:5,chat:[{side:1,text:'One'},{side:-1,text:'Own'},{side:1,text:'Two'}]})")
 assert.deepEqual(muted.sounds,['audio/chat.mp3','One','Two'])
 muted.els.onlineSound.onclick()
 r.els.readChat.onclick()
 for(const client of [w,r]){
  assert.equal(client.sounds.filter(x=>x==='audio/chat.mp3').length,1)
  await client.evalJS("request('state')")
  assert.equal(client.sounds.filter(x=>x==='audio/chat.mp3').length,1)
 }
 r.els.onlineSound.onclick()
 assert.equal(r.els.onlineSound.textContent,r.evalJS('soundOn')?'Sound off':'Sound on')
 r.evalJS('chatSound()')
 assert.equal(r.sounds.filter(x=>x==='audio/chat.mp3').length,1)
 r.els.onlineSound.onclick()
 assert.equal(r.els.onlineSound.textContent,r.evalJS('soundOn')?'Sound off':'Sound on')
 const [a,t]=w.evalJS('game.legal[0]')
 await w.evalJS("request('state')")
 w.els.board.children[a].onclick()
 w.els.board.children[t].onclick()
 await w.wait()
 await r.evalJS("request('state')")
 assert.equal(r.evalJS('game.s'),-1)
 assert.equal(w.els.awayTurn.textContent,'To move')
 assert.equal(w.els.homeTurn.textContent,'')
 assert.equal(r.els.homeTurn.textContent,'To move')
 assert.equal(r.els.awayTurn.textContent,'')
 await r.evalJS("request('state')")
 for(const c of [w,r])assert.deepEqual(c.sounds.filter(Number.isFinite),[260])
 w.els.onlineSound.onclick()
 const [from,to]=r.evalJS('game.legal[0]')
 r.els.board.children[63-from].onclick()
 r.els.board.children[63-to].onclick()
 await r.wait()
 await w.evalJS("request('state')")
 assert.deepEqual(w.sounds.filter(Number.isFinite),[260])
 assert.deepEqual(r.sounds.filter(Number.isFinite),[260,260])
 w.els.onlineSound.onclick()
 const reload=client(page,base,hash,w.store)
 await reload.wait()
 assert.equal(reload.sounds.length,0)
 assert.equal(reload.evalJS('game.me'),1)
 assert.equal(reload.evalJS('game.notes.length'),2)
 r.els.resign.onclick()
 assert(r.els.confirmResign.open)
 r.els.keepPlaying.onclick()
 assert(!r.els.confirmResign.open&&!r.evalJS('game.end'))
 r.els.resign.onclick()
 await r.els.confirmLoss.onclick()
 await reload.evalJS("request('state')")
 for(const c of [r,reload]){
  assert(c.els.result.open&&c.els.resign.hidden)
  assert.equal(c.els.winner.textContent,c===r?'You lost!':'You won!')
  assert(c.els.stats.textContent.includes('Red resigned.'))
 }
 reload.store.set('dame.language','en')
 await reload.els.rematch.onclick()
 assert(reload.els.rematch.disabled)
 await reload.els.rematch.onclick()
 assert(reload.evalJS('game.end'))
 await r.evalJS("request('state')")
 assert.equal(r.els.rematch.textContent,'Accept rematch')
 await r.els.rematch.onclick()
 await reload.evalJS("request('state')")
 for(const c of [r,reload]){
  assert.equal(c.sounds.at(-1),c===r?'Weiß ist am Zug.':'White to move.')
  assert(!c.els.result.open)
  assert(c.evalJS('game.round===1&&!game.end&&game.notes.length===0&&game.s===1'))
  assert.equal(c.els.messages.children.length,0)
 }
 await reload.evalJS("request('resign')")
 await r.evalJS("request('state')")
 await r.els.rematch.onclick()
 await reload.els.leave.onclick()
 await r.evalJS("request('state')")
 assert(r.els.rematch.hidden)
 assert.equal(r.els.rematchStatus.textContent,'Your opponent left the table.')
 console.log('Both clients + reload + resignation + rematch + leave OK')
}
