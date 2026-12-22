// Browser simulation using the live PHP test server.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const script=fs.readFileSync(__dirname+'/game.js','utf8')
function client(page,base,hash='',store=new Map()){
 const item=()=>({style:{setProperty(){}},children:[],selectedOptions:[{text:'Dame'}],focus(){},setRangeText(icon,start,end){this.value=this.value.slice(0,start)+icon+this.value.slice(end)},setAttribute(){},showModal(){this.open=true},close(){this.open=false},append(...x){this.children.push(...x)},replaceChildren(){this.children=[]}})
 const els={},location={hash,search:'',href:base+'online.php'+hash,hostname:'localhost',replace(url){this.href=url}}
 for(const [,id] of page.matchAll(/ id="(\w+)"/g))els[id]=item()
 els.kind.value='de'
 const ctx=vm.createContext({
  location,crypto:require('node:crypto').webcrypto,URLSearchParams,AbortSignal,AbortController,
  localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},
  document:{getElementById:k=>els[k],createElement:item,addEventListener(){}},
  history:{replaceState(a,b,url){location.href=base+url}},
  window:{dameConfig:JSON.parse(page.split('window.dameConfig=')[1].split(';</script>')[0]),addEventListener(){}},fetch:(url,opts)=>fetch(base+url,opts),clearTimeout,setTimeout:(fn,ms)=>ms===10000?setTimeout(fn,ms):null
 })
 const evalJS=expr=>vm.runInContext(expr,ctx)
 evalJS(script)
 async function wait(){
  for(let i=0;i<200&&evalJS('busy');i++)await new Promise(r=>setTimeout(r,10))
  assert(!evalJS('busy'))
  assert(!els.connection.textContent,els.connection.textContent)
 }
 return {els,evalJS,wait,store}
}
module.exports=async(page,base)=>{
 const w=client(page,base)
 await w.els.start.onclick()
 const hash='#'+w.evalJS('id')
 const r=client(page,base)
 await r.evalJS('refresh()')
 assert(r.els.lobby.open)
 assert.equal(r.els.offers.children[0].children[1].textContent,'Join')
 await r.els.offers.children[0].children[1].onclick()
 assert(!r.els.lobby.open)
 await w.evalJS("request('state')")
 w.els.message.value='Hello <b>Red</b>'
 w.els.message.selectionStart=w.els.message.selectionEnd=5
 w.els.smileys.children[0].onclick()
 assert.equal(w.els.message.value,'Hello🙂 <b>Red</b>')
 await w.els.chatForm.onsubmit({preventDefault(){}})
 await r.evalJS("request('state')")
 assert.equal(r.els.messages.children[0].children[1],'Hello🙂 <b>Red</b>')
 assert.equal(w.els.message.value,'')
 const [a,t]=w.evalJS('game.legal[0]')
 await w.evalJS("request('state')")
 w.els.board.children[a].onclick()
 w.els.board.children[t].onclick()
 await w.wait()
 await r.evalJS("request('state')")
 assert.equal(r.evalJS('game.s'),-1)
 const [from,to]=r.evalJS('game.legal[0]')
 r.els.board.children[63-from].onclick()
 r.els.board.children[63-to].onclick()
 await r.wait()
 const reload=client(page,base,hash,w.store)
 await reload.wait()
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
 await reload.els.rematch.onclick()
 assert(reload.els.rematch.disabled)
 await reload.els.rematch.onclick()
 assert(reload.evalJS('game.end'))
 await r.evalJS("request('state')")
 assert.equal(r.els.rematch.textContent,'Accept rematch')
 await r.els.rematch.onclick()
 await reload.evalJS("request('state')")
 for(const c of [r,reload]){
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
