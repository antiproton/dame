const fs=require('fs'),vm=require('vm'),assert=require('assert')
const html=fs.readFileSync('training.php','utf8'),data={}
function boot(){
 const els={}
 for(const [,id] of html.matchAll(/ id="(\w+)"/g))els[id]={replaceChildren(){},insertRow:()=>({insertCell:()=>({})})}
 els.kind.value='de';els.games.value=40;els.seed.value=42
 const c={document:{getElementById:k=>els[k]},window:{addEventListener(){}},URL,Blob,localStorage:{getItem:k=>data[k],setItem:(k,v)=>data[k]=v,removeItem:k=>delete data[k]},Worker:class{postMessage(){} terminate(){}}}
 vm.createContext(c)
 for(const [,file] of html.matchAll(/<script src="([^?]+)\?/g))vm.runInContext(fs.readFileSync(file,'utf8'),c)
 return {els,run:s=>vm.runInContext(s,c)}
}
let {els,run}=boot()
els.setup.onsubmit({preventDefault(){}})
const pair='worker.onmessage({data:{results:[0,0]}})'
run(pair);els.pause.onclick()
assert.equal(els.status.textContent,'Pausiert')
;({els,run}=boot())
assert.equal(run('state.n'),2)
els.pause.onclick()
for(let i=0;i<19;i++)run(pair)
assert.equal(els.status.textContent,'Abgeschlossen')
els.apply.onclick()
assert(data['dame.active.v1.de'])
els.kind.value='int';els.kind.onchange()
assert(!run('state'));assert(els.reset.disabled)
els.kind.value='de';els.kind.onchange();els.reset.onclick()
assert(!data['dame.active.v1.de'])
console.log('Training UI OK')
